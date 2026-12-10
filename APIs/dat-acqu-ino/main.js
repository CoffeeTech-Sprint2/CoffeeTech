// importa os bibliotecas necessários
const serialport = require('serialport');
const express = require('express');
const mysql = require('mysql2');

// constantes para configurações
const SERIAL_BAUD_RATE = 9600;
const SERVIDOR_PORTA = 3300;

// habilita ou desabilita a inserção de dados no banco de dados
const HABILITAR_OPERACAO_INSERIR = true;

function gerarUmidade(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gerarUmidadeReal(min,max){
   return Math.floor(Math.random() * (max - min + 1)) + min;
}

// função para comunicação serial
const serial = async (
    valoresSensorPorcentagem,
   // valoresSensorDigital,
) => {

    // conexão com o banco de dados MySQL
    let poolBancoDados = mysql.createPool(
        {
            host: '10.18.32.14',
            user: 'user_insert',
            password: 'Admin@123',
            database: 'coffeeTech',
            port: 3307
        }
        
    ).promise();

    // lista as portas seriais disponíveis e procura pelo Arduino
    const portas = await serialport.SerialPort.list();
    const portaArduino = portas.find((porta) => porta.vendorId == 2341 && porta.productId == 43);
    if (!portaArduino) {
        throw new Error('O arduino não foi encontrado em nenhuma porta serial');
    }

    // configura a porta serial com o baud rate especificado
    const arduino = new serialport.SerialPort(
        {
            path: portaArduino.path,
            baudRate: SERIAL_BAUD_RATE
        }
    );

    // evento quando a porta serial é aberta
    arduino.on('open', () => {
        console.log(`A leitura do arduino foi iniciada na porta ${portaArduino.path} utilizando Baud Rate de ${SERIAL_BAUD_RATE}`);
    });

    // processa os dados recebidos do Arduino
    arduino.pipe(new serialport.ReadlineParser({ delimiter: '\r\n' })).on('data', async (data) => {
        console.log(data);
        const valores = data.split(';');
        const sensorPorcentagem = parseFloat(valores[1]);
        const aguaDisponivel = ((sensorPorcentagem - 21) / (36 - 21)) * 100 
        const aguaDisponivelFinal = Math.max(0, aguaDisponivel);

        const leituras = [
            gerarUmidade(30, 33),  // Sensor 1: Adequado
            gerarUmidade(29, 36),  // Sensor 2: Atenção
            gerarUmidade(29, 31),  // Sensor 3: Crítico
            gerarUmidade(50, 60), // Sensor 4: Encharcado
            gerarUmidade(30, 36),  // Sensor 5: Adequado
            gerarUmidade(37, 47)   // Sensor 6: Atenção
        ];

        const leiturasReais = [
            gerarUmidadeReal(34.7,31.8)
        ]
                // const sensorAnalogico = parseFloat(valores[1]);

        // armazena os valores dos sensores nos arrays correspondentes
        // valoresSensorAnalogico.push(sensorAnalogico);
        valoresSensorPorcentagem.push(sensorPorcentagem);

        // insere os dados no banco de dados (se habilitado)
        if (HABILITAR_OPERACAO_INSERIR) {

            // este insert irá inserir os dados na tabela "medida"
            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [aguaDisponivelFinal + leiturasReais[0], 1]);
            
            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [leituras[0], 2]);
            
            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [leituras[1], 3]);

            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [leituras[2], 4]);
            
            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [leituras[3], 5]);
            
            await poolBancoDados.execute(
                'INSERT INTO leitura (umidade, fkSensor) VALUES (?, ?)',
                [leituras[4], 6]);


            console.log("Valores inseridos no banco:");
            
            console.log("Sensor Real:", aguaDisponivelFinal);
            console.log("Sensor 1:", leituras[0]);
            console.log("Sensor 2:", leituras[1]);
            console.log("Sensor 3:", leituras[2]);
            console.log("Sensor 4:", leituras[3]);
            console.log("Sensor 5:", leituras[4]);
            console.log("Sensor 6:", leituras[5]);
            
        }

    });

    // evento para lidar com erros na comunicação serial
    arduino.on('error', (mensagem) => {
        console.error(`Erro no arduino (Mensagem: ${mensagem}`)
    });
}

// função para criar e configurar o servidor web
const servidor = (
    // valoresSensorAnalogico
    valoresSensorPorcentagem
) => {
    const app = express();

    // configurações de requisição e resposta
    app.use((request, response, next) => {
        response.header('Access-Control-Allow-Origin', '*');
        response.header('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept');
        next();
    });

    // inicia o servidor na porta especificada
    app.listen(SERVIDOR_PORTA, () => {
        console.log(`API executada com sucesso na porta ${SERVIDOR_PORTA}`);
    });

    // define os endpoints da API para cada tipo de sensor
    app.get('/sensores/porcentagem', (_, response) => {
        return response.json(valoresSensorPorcentagem);
    });
    //app.get('/sensores/digital', (_, response) => {
        //return response.json(valoresSensorDigital);
    //});
}

// função principal assíncrona para iniciar a comunicação serial e o servidor web
(async () => {
    // arrays para armazenar os valores dos sensores
    const valoresSensorPorcentagem = [];
    // const valoresSensorDigital = [];

    // inicia a comunicação serial
    await serial(
        valoresSensorPorcentagem
        // valoresSensorDigital
    );

    // inicia o servidor web
    servidor(
        valoresSensorPorcentagem
       // valoresSensorDigital
    );
})();