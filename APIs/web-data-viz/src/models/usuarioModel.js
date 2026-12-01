var database = require("../database/config")

function autenticar(email, senha) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function entrar(): ", email, senha)
    var instrucaoSql = `
        SELECT idUsuario as id, nome, email, fkEmpresa as empresaId FROM usuario WHERE email = '${email}' AND senha = '${senha}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function cadastrar(nome, email, senha, fkEmpresa, telefone, celular) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", nome, email, senha, fkEmpresa, telefone, celular);
    
    var instrucaoSql = `
        INSERT INTO usuario (nome, email, senha, fkEmpresa, telefone, celular) VALUES ('${nome}', '${email}', '${senha}', ${fkEmpresa} , '${telefone}', '${celular}'   );
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function carregarKpis(idSensor){
    var id = Number(idSensor);
    var instrucaoSql = `
    SELECT
        MIN(umidade) AS menorUmidade,
        MAX(umidade) AS maiorUmidade,
        ROUND(AVG(umidade), 1) AS mediaUmidade
    FROM leitura
    WHERE fkSensorLeitura = ${id}
      AND DATE(dataHora) = CURDATE();`
    return database.executar(instrucaoSql)
};

function carregarUmidadeAtual(idSensor){
    var id = Number(idSensor);
    var instrucaoSql = `
    SELECT
        umidade AS umidadeAtual,
        DATE_FORMAT(dataHora, '%Hh%i') AS horaAtual
    FROM leitura
    WHERE fkSensorLeitura = ${id}
    ORDER BY dataHora DESC LIMIT 1`;
    return database.executar(instrucaoSql)
}

function buscarEmpresa(cnpj){
    var buscarEmpresa = `
        select idEmpresa from empresa 
        where cnpj = '${cnpj}' limit 1;
        `;

    console.log("Executando a instrução SQL: \n" + buscarEmpresa);
    return database.executar(buscarEmpresa)
}

function carregarGrafico(idSensor) {
    var id = Number(idSensor);
    var instrucaoSql = `
        SELECT
            DATE_FORMAT(dataHora, '%Hh%i') AS hora,
            umidade
        FROM (
            SELECT umidade, dataHora
            FROM leitura
            WHERE fkSensorLeitura = ${id}
            ORDER BY dataHora DESC
            LIMIT 9
        ) AS ultimas
        ORDER BY dataHora ASC;`;
    return database.executar(instrucaoSql);
}

function buscarValoresKpis(){
    var instrucaoSql = `
        SELECT s.idSensor AS id,
               s.nome AS nome,
               s.localizacaoInterna AS zona,
               s.fase AS fase,
               l.umidade AS umidade,
               DATE_FORMAT(l.dataHora, '%d/%m %H:%i') AS hora
        FROM sensor s
        JOIN leitura l ON l.idLeitura = (
            SELECT l2.idLeitura
            FROM leitura l2
            WHERE l2.fkSensorLeitura = s.idSensor
            ORDER BY l2.dataHora DESC, l2.idLeitura DESC
            LIMIT 1
        );`;
    return database.executar(instrucaoSql);
}

function buscarHistorico(idSensor, periodo) {
    var id = Number(idSensor);
    var ancora = `(SELECT MAX(dataHora) FROM leitura WHERE fkSensorLeitura = ${id})`;
    var instrucaoSql;

    if (periodo == '24h') {
    instrucaoSql = `
        SELECT umidade, DATE_FORMAT(dataHora, '%H:%i:%s') AS rotulo
        FROM (
            SELECT umidade, dataHora
            FROM leitura
            WHERE fkSensorLeitura = ${id}
            ORDER BY dataHora DESC
            LIMIT 30
        ) AS ultimas
        ORDER BY dataHora ASC;`;
} else {
        var dias = periodo == '7d' ? 7 : 30;
        instrucaoSql = `
            SELECT ROUND(AVG(umidade), 1) AS umidade,
                   DATE_FORMAT(MIN(dataHora), '%d/%m') AS rotulo
            FROM leitura
            WHERE fkSensorLeitura = ${id}
              AND dataHora >= ${ancora} - INTERVAL ${dias} DAY
            GROUP BY DATE(dataHora)
            ORDER BY DATE(dataHora);`;
    }
    return database.executar(instrucaoSql);
}



module.exports = {
    autenticar,
    cadastrar,
    carregarUmidadeAtual,
    carregarKpis,
    buscarEmpresa,
    carregarGrafico,
    buscarValoresKpis,
    buscarHistorico
};

