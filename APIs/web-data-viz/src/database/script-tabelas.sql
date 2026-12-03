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

insert into propriedade (nomeFazenda, hectares, cep, fkEmpresa) values
('Fazenda Batatinha', 20.00, '09371-055', 1);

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



insert into sensor (localizacaoInterna, dataInstalacao) values
('zona 1','2026-10-23'),
('Zona 2','2026-10-23'),
('zona 3','2026-1-23');

insert into propriedade values
(default,'Fazenda Batatinha',20.00,'09371-055',1);

select * from empresa;

select * from usuario;

select * from manutencao;

select * from leitura;

select * from sensor;

select 
    L.umidade,
    S.localizacaoInterna,
    case 
        when umidade < 30 then 'Alerta | Umidade abaixo de 30%'
        when umidade > 60 then 'Alerta | Umidade acima de 60%'
        else 'Umidade | Faixa normal'
    end as Alertas
    from leitura as L
    join sensor as S on L.fkSensor = idSensor;

insert into propriedade (nomeFazenda, fkEmpresa) values ('Fazenda Firmao', 1);
insert into propriedade (nomeFazenda, fkEmpresa) values ('Fazenda Boa-Vista', 1);

insert into empresa (razaoSocial, cnpj) values ('Maroli Holding', '12345678000196'), ('Campo Mistico', '12345678000197');

update sensor set localizacaoInterna = 'Zona 1' where idSensor = 1;
update sensor set localizacaoInterna = 'Zona 3' where idSensor = 3;

insert into sensor (localizacaoInterna, fkPropriedade) values ('Zona 1', 1),('Zona 2', 1),('Zona 3', 1),('Zona 2', 1);

alter table sensor add column nome varchar(45);

update sensor set nome = 'CT-001' where idSensor = 1;
update sensor set nome = 'CT-002' where idSensor = 2;
update sensor set nome = 'CT-003' where idSensor = 3;
update sensor set nome = 'CT-004' where idSensor = 4;
update sensor set nome = 'CT-005' where idSensor = 5;
update sensor set nome = 'CT-006' where idSensor = 6;
update sensor set nome = 'CT-007' where idSensor = 7;

ALTER TABLE sensor ADD COLUMN fase VARCHAR(45);

update sensor set fase = 'Florada'   where idSensor in (1, 4, 7);
update sensor set fase = 'Granação'  where idSensor in (2, 5, 8, 10);
update sensor set fase = 'Maturação' where idSensor in (3, 6, 9);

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


                         

-- 1. vw_kpi_dia_sensor
-- Mostra a mínima, a máxima e a média de umidade de HOJE, por sensor
-- (uma linha por sensor).
create or replace view vw_kpi_dia_sensor as
select
    fkSensor                 as idSensor,
    min(umidade)             as menorUmidade,
    max(umidade)             as maiorUmidade,
    round(avg(umidade), 1)   as mediaUmidade
    from leitura
    where date(dataHora) = curdate()
    group by fkSensor;

create or replace view vw_valores_kpis as
select
    s.idSensor                                  as id,
    s.nome                                      as nome,
    s.localizacaoInterna                        as zona,
    s.fase                                      as fase,
    l.umidade                                   as umidade,
    date_format(l.dataHora, '%d/%m %H:%i')      as hora
    from sensor as s
    join leitura as l on l.idLeitura = (
        select l2.idLeitura
        from leitura as l2
        where l2.fkSensor = s.idSensor
        order by l2.dataHora desc, l2.idLeitura desc
        limit 1
    );

ALTER TABLE zona ADD COLUMN fase VARCHAR(45);
UPDATE zona SET fase = 'Florada'   WHERE idZona = 1;
UPDATE zona SET fase = 'Granação'  WHERE idZona = 2;
UPDATE zona SET fase = 'Maturação' WHERE idZona = 3;

UPDATE sensor SET fkZona = 1 WHERE idSensor IN (4, 7);
UPDATE sensor SET fkZona = 2 WHERE idSensor IN (5, 8, 10);
UPDATE sensor SET fkZona = 3 WHERE idSensor IN (6, 9);
UPDATE sensor SET fkPropriedade = 1 WHERE fkPropriedade IS NULL;

UPDATE sensor SET nome = CONCAT('CT-', LPAD(idSensor, 3, '0')) WHERE nome IS NULL;

CREATE OR REPLACE VIEW vw_valores_kpis AS
SELECT s.idSensor AS id,
       s.nome AS nome,
       z.nome AS zona,
       z.fase AS fase,
       l.umidade AS umidade,
       DATE_FORMAT(l.dataHora, '%d/%m %H:%i') AS hora
FROM sensor s
JOIN zona z ON z.idZona = s.fkZona
JOIN leitura l ON l.idLeitura = (
    SELECT l2.idLeitura
    FROM leitura l2
    WHERE l2.fkSensor = s.idSensor
    ORDER BY l2.dataHora DESC, l2.idLeitura DESC
    LIMIT 1
);

ALTER TABLE sensor DROP COLUMN fase;