-- CoffeeTech - script do banco com a NOVA MODELAGEM (zona + responsável)

CREATE DATABASE coffeeTech;
use coffeeTech;


create table empresa(
idEmpresa int primary key auto_increment,
razaoSocial varchar(45),
cnpj char(14),
dataAdesao datetime default current_timestamp,
cep char(8),
numEndereco varchar(45),
logradouro varchar(45)
);

create table usuario(
idUsuario int primary key auto_increment,
nome varchar(45),
celular char(11),
email varchar(45),
senha varchar(45),
fkEmpresa int,
CONSTRAINT chkEmail CHECK (email like ('%@%')),
CONSTRAINT fkUsuarioEmpresa FOREIGN KEY (fkEmpresa) REFERENCES empresa(idEmpresa)
);

create table propriedade(
idPropriedade int primary key auto_increment,
nomeFazenda varchar(45),
hectares decimal(6,2),
cep char(9),
tipoSolo varchar(45),
fkEmpresa int,
CONSTRAINT fkEmpresaPropriedade FOREIGN KEY (fkEmpresa) REFERENCES empresa(idEmpresa)
);

-- NOVA: 1 propriedade tem várias zonas / 1 zona pertence a 1 propriedade
create table zona(
idZona int primary key auto_increment,
nome varchar(45),
tipoSolo varchar(45),
areaHectares decimal(6,2),
fkPropriedade int,
CONSTRAINT fkZonaPropriedade FOREIGN KEY (fkPropriedade) REFERENCES propriedade(idPropriedade)
);

-- NOVA (N:M): 1 usuário trabalha em várias zonas / 1 zona tem vários responsáveis
create table responsavel_zona(
fkZona int,
fkResponsavel int,
funcao varchar(45),
CONSTRAINT pkResponsavelZona PRIMARY KEY (fkZona, fkResponsavel),
CONSTRAINT fkResponsavelZonaZona FOREIGN KEY (fkZona) REFERENCES zona(idZona),
CONSTRAINT fkResponsavelZonaUsuario FOREIGN KEY (fkResponsavel) REFERENCES usuario(idUsuario)
);

create table sensor(
idSensor int primary key auto_increment,
localizacaoInterna varchar(45),
dataInstalacao datetime,
fkZona int,
fkPropriedade int,
CONSTRAINT fkSensorZona FOREIGN KEY (fkZona) REFERENCES zona(idZona),
CONSTRAINT fkPropriedadeSensor FOREIGN KEY (fkPropriedade) REFERENCES propriedade(idPropriedade)
);

create table leitura(
idLeitura int primary key auto_increment,
umidade decimal(4,1),
dataHora datetime default current_timestamp,
fkSensor int,
CONSTRAINT fkLeituraSensor FOREIGN KEY (fkSensor) REFERENCES sensor(idSensor)
);

create table manutencao(
idManutencao int auto_increment,
dataManutencao datetime,
descricao varchar(45),
fkSensor int,
CONSTRAINT pkManutencao PRIMARY KEY (idManutencao, fkSensor),
CONSTRAINT fkSensorManutencao FOREIGN KEY (fkSensor) REFERENCES sensor(idSensor)
);


insert into empresa (razaoSocial, cnpj, cep, numEndereco, logradouro) values
('Empresa Batatinha', '12345678000195', '09371055', '120', 'Estrada do Café');

insert into usuario (nome, celular, email, senha, fkEmpresa) values
('Carlos Batatinha', '11999990001', 'carlos@batatinha.com', 'senha123', 1),
('Ana Souza',        '11999990002', 'ana@batatinha.com',    'senha123', 1),
('João Lima',        '11999990003', 'joao@batatinha.com',   'senha123', 1);

insert into propriedade (nomeFazenda, hectares, cep, tipoSolo, fkEmpresa) values
('Fazenda Batatinha', 20.00, '09371-055', 'Solo Argiloso', 1);

insert into zona (nome, tipoSolo, areaHectares, fkPropriedade) values
('Zona 1 - Encosta', 'Latossolo vermelho', 8.00, 1),
('Zona 2 - Baixada', 'Argissolo',          7.00, 1),
('Zona 3 - Platô',   'Solo Argiloso',      5.00, 1);

-- N:M em ação: o Carlos é gestor das 3 zonas; a Zona 2 tem 2 técnicos
insert into responsavel_zona (fkZona, fkResponsavel, funcao) values
(1, 1, 'Gestor'),
(2, 1, 'Gestor'),
(3, 1, 'Gestor'),
(1, 2, 'Técnico'),
(2, 2, 'Técnico'),
(2, 3, 'Técnico'),
(3, 3, 'Técnico');

insert into sensor (localizacaoInterna, dataInstalacao, fkZona, fkPropriedade) values
('Linha 05, pé 20', '2026-10-23', 1, 1),
('Linha 18, pé 42', '2026-10-23', 2, 1),
('Linha 03, pé 10', '2026-10-23', 3, 1);

insert into leitura (umidade, fkSensor) values
(45.0, 1),
(25.5, 2),
(65.2, 3);

insert into manutencao (dataManutencao, descricao, fkSensor) values
('2026-11-20 10:00:00', 'Limpeza da sonda', 2);


select * from empresa;
select * from usuario;
select * from propriedade;
select * from zona;
select * from responsavel_zona;
select * from sensor;
select * from leitura;
select * from manutencao;


-- Alertas de umidade, agora mostrando a zona e a fazenda
select
    L.umidade,
    L.dataHora,
    S.localizacaoInterna,
    Z.nome as zona,
    P.nomeFazenda as fazenda,
    case
        when L.umidade < 30 then 'Alerta | Umidade abaixo de 30%'
        when L.umidade > 60 then 'Alerta | Umidade acima de 60%'
        else 'Umidade | Faixa normal'
    end as Alertas
    from leitura as L
    join sensor as S on L.fkSensor = S.idSensor
    join zona as Z on S.fkZona = Z.idZona
    join propriedade as P on Z.fkPropriedade = P.idPropriedade;

-- Quem é responsável por cada zona (N:M)
select
    Z.nome as zona,
    U.nome as responsavel,
    RZ.funcao,
    U.celular
    from responsavel_zona as RZ
    join zona as Z on RZ.fkZona = Z.idZona
    join usuario as U on RZ.fkResponsavel = U.idUsuario
    order by Z.nome;

-- Quem deve ser avisado quando a leitura sai da faixa
select
    Z.nome as zona,
    L.umidade,
    U.nome as avisar,
    U.celular
    from leitura as L
    join sensor as S on L.fkSensor = S.idSensor
    join zona as Z on S.fkZona = Z.idZona
    join responsavel_zona as RZ on RZ.fkZona = Z.idZona
    join usuario as U on RZ.fkResponsavel = U.idUsuario
    where L.umidade < 30 or L.umidade > 60;


-- VIEWS PARA A DASHBOARD
-- Todas trazem fkEmpresa, para a API filtrar pela empresa de quem
-- fez login (o autenticar() já devolve empresaId).

-- Última leitura de cada sensor + zona + status
create view vw_ultima_leitura_sensor as
select
    S.idSensor,
    S.localizacaoInterna,
    Z.idZona,
    Z.nome as zona,
    P.nomeFazenda as fazenda,
    P.fkEmpresa,
    L.umidade,
    L.dataHora,
    case
        when L.umidade < 30 or L.umidade > 60 then 'Crítico'
        when L.umidade < 35 or L.umidade > 55 then 'Atenção'
        else 'Adequado'
    end as status
    from sensor as S
    join zona as Z on S.fkZona = Z.idZona
    join propriedade as P on Z.fkPropriedade = P.idPropriedade
    join leitura as L on L.fkSensor = S.idSensor
    where L.idLeitura = (select max(L2.idLeitura)
                         from leitura as L2
                         where L2.fkSensor = S.idSensor);

-- KPIs do topo: total de sensores e quantos estão em cada status
--    Alimenta: "24 sensores", "3 críticos", "5 em atenção", "16 adequados"
--    e o aviso "3 sensores em nível crítico"
create view vw_kpi_status as
select
    fkEmpresa,
    count(*) as totalSensores,
    count(distinct idZona) as totalZonas,
    sum(status = 'Crítico')  as qtdCritico,
    sum(status = 'Atenção')  as qtdAtencao,
    sum(status = 'Adequado') as qtdAdequado
    from vw_ultima_leitura_sensor
    group by fkEmpresa;

-- Resumo por zona: média, mínima e máxima de umidade nas últimas 24h
--    Alimenta: o filtro "Zona / Seção da plantação" e a comparação entre zonas
create view vw_resumo_zona_24h as
select
    Z.idZona,
    Z.nome as zona,
    P.fkEmpresa,
    count(distinct S.idSensor) as qtdSensores,
    round(avg(L.umidade), 1) as mediaUmidade,
    min(L.umidade) as menorUmidade,
    max(L.umidade) as maiorUmidade
    from zona as Z
    join propriedade as P on Z.fkPropriedade = P.idPropriedade
    join sensor as S on S.fkZona = Z.idZona
    join leitura as L on L.fkSensor = S.idSensor
    where L.dataHora >= now() - interval 24 hour
    group by Z.idZona, Z.nome, P.fkEmpresa;

-- Histórico das últimas 24h de cada sensor
--    Alimenta: os gráficos "Histórico · últimas 24 horas" de cada card
create view vw_historico_24h as
select
    S.idSensor,
    Z.nome as zona,
    P.fkEmpresa,
    L.umidade,
    L.dataHora,
    date_format(L.dataHora, '%Hh%i') as hora
    from leitura as L
    join sensor as S on L.fkSensor = S.idSensor
    join zona as Z on S.fkZona = Z.idZona
    join propriedade as P on Z.fkPropriedade = P.idPropriedade
    where L.dataHora >= now() - interval 24 hour;

--    Alertas com responsável: sensores fora da faixa + quem avisar
--    Usa a N:M responsavel_zona. Alimenta: a faixa de alerta do topo
--    e uma lista "quem precisa agir"
create view vw_alerta_responsavel as
select
    V.idSensor,
    V.zona,
    V.fazenda,
    V.fkEmpresa,
    V.umidade,
    V.dataHora,
    V.status,
    U.nome as responsavel,
    RZ.funcao,
    U.celular
    from vw_ultima_leitura_sensor as V
    join responsavel_zona as RZ on RZ.fkZona = V.idZona
    join usuario as U on RZ.fkResponsavel = U.idUsuario
    where V.status <> 'Adequado';


select * from vw_kpi_status where fkEmpresa = 1;

select * from vw_ultima_leitura_sensor
    where fkEmpresa = 1
    order by field(status, 'Crítico', 'Atenção', 'Adequado'), umidade;

select * from vw_ultima_leitura_sensor
    where fkEmpresa = 1 and idZona = 2;    -- filtro de zona

select * from vw_resumo_zona_24h where fkEmpresa = 1;

select hora, umidade from vw_historico_24h
    where idSensor = 1
    order by dataHora;

select * from vw_alerta_responsavel where fkEmpresa = 1;
