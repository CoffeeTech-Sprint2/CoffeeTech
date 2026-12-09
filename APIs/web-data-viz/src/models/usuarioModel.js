var database = require("../database/config")

function autenticar(email, senha) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function entrar(): ", email, senha)
    var instrucaoSql = `
        SELECT idUsuario as id, nome, email, fkEmpresa as empresaId FROM usuario WHERE email = '${email}' AND senha = '${senha}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function cadastrar(nome, email, senha, fkEmpresa, celular) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", nome, email, senha, fkEmpresa, celular);
    
    var instrucaoSql = `
        INSERT INTO usuario (nome, email, senha, fkEmpresa, celular) VALUES ('${nome}', '${email}','${senha}', ${fkEmpresa} , '${celular}');
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function carregarKpis(idSensor){
    var id = Number(idSensor);
    var instrucaoSql = `
    SELECT menorUmidade, maiorUmidade, mediaUmidade
    FROM vw_kpi_dia_sensor
    WHERE idSensor = ${id};`
    return database.executar(instrucaoSql)
};

function carregarUmidadeAtual(idSensor){
    var id = Number(idSensor);
    var instrucaoSql = `
    SELECT
        umidade AS umidadeAtual,
        DATE_FORMAT(dataHora, '%Hh%i') AS horaAtual,
        DATE_FORMAT(dataHora, '%d/%m/%Y') AS dataAtual
    FROM leitura
    WHERE fkSensor = ${id}
    ORDER BY dataHora DESC LIMIT 1`;
    console.log("UMIDADE ATUAL (versão nova):\n" + instrucaoSql);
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
            WHERE fkSensor = ${id}
            ORDER BY dataHora DESC
            LIMIT 9
        ) AS ultimas
        ORDER BY dataHora ASC;`;
    return database.executar(instrucaoSql);
}

function buscarValoresKpis(){
    var instrucaoSql = `
        SELECT * FROM vw_valores_kpis`;
    return database.executar(instrucaoSql);
}

function buscarHistorico(idSensor) {
 var id = Number(idSensor);
 var instrucaoSql = `
 SELECT umidade, DATE_FORMAT(dataHora, '%H:%i:%s') AS rotulo
 FROM (
 SELECT umidade, dataHora
 FROM leitura
 WHERE fkSensor = ${id}
 ORDER BY dataHora DESC
 LIMIT 30
 ) AS ultimas
 ORDER BY dataHora ASC;`;
 return database.executar(instrucaoSql);
}

function buscarKpisComparativo() {
    var instrucaoSql = `
        SELECT v.id, v.fase,
            (SELECT l.umidade FROM leitura l
              WHERE l.fkSensor = v.id AND l.dataHora <= NOW() - INTERVAL 7 DAY
              ORDER BY l.dataHora DESC LIMIT 1) AS umidade7d,
            (SELECT l.umidade FROM leitura l
              WHERE l.fkSensor = v.id AND l.dataHora <= NOW() - INTERVAL 30 DAY
              ORDER BY l.dataHora DESC LIMIT 1) AS umidade30d
        FROM vw_valores_kpis v;`;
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
    buscarHistorico,
    buscarKpisComparativo
};

