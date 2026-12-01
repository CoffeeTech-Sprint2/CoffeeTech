-- Arquivo de apoio, caso você queira criar tabelas como as aqui criadas para a API funcionar.
-- Você precisa executar os comandos no banco de dados para criar as tabelas,
-- ter este arquivo aqui não significa que a tabela em seu BD estará como abaixo!

/*
comandos para mysql server
*/

-- CREATE DATABASE aquatech;

-- USE aquatech;

-- CREATE TABLE empresa (
-- 	id INT PRIMARY KEY AUTO_INCREMENT,
-- 	razao_social VARCHAR(50),
-- 	cnpj CHAR(14),
-- 	codigo_ativacao VARCHAR(50)
-- );

-- CREATE TABLE usuario (
-- 	id INT PRIMARY KEY AUTO_INCREMENT,
-- 	nome VARCHAR(50),
-- 	email VARCHAR(50),
-- 	senha VARCHAR(50),
-- 	fk_empresa INT,
-- 	FOREIGN KEY (fk_empresa) REFERENCES empresa(id)
-- );

-- CREATE TABLE aviso (
-- 	id INT PRIMARY KEY AUTO_INCREMENT,
-- 	titulo VARCHAR(100),
-- 	descricao VARCHAR(150),
-- 	fk_usuario INT,
-- 	FOREIGN KEY (fk_usuario) REFERENCES usuario(id)
-- );

-- create table aquario (
-- 	id INT PRIMARY KEY AUTO_INCREMENT,
-- 	descricao VARCHAR(300),
-- 	fk_empresa INT,
-- 	FOREIGN KEY (fk_empresa) REFERENCES empresa(id)
-- );


-- create table medida (
-- 	id INT PRIMARY KEY AUTO_INCREMENT,
-- 	temperatura DECIMAL,
-- 	momento DATETIME,
-- 	fk_aquario INT,
-- 	FOREIGN KEY (fk_aquario) REFERENCES aquario(id)
-- );

-- insert into empresa (razao_social, codigo_ativacao) values ('Empresa 1', 'ED145B');
-- insert into empresa (razao_social, codigo_ativacao) values ('Empresa 2', 'A1B2C3');
-- insert into aquario (descricao, fk_empresa) values ('Aquário de Estrela-do-mar', 1);
-- insert into aquario (descricao, fk_empresa) values ('Aquário de Peixe-dourado', 2);

CREATE DATABASE coffeeTech;
use coffeeTech;
create table empresa(
idEmpresa int primary key auto_increment,
razaoSocial varchar(45),
cnpj char(14) null,
dataAdesao datetime,
cep char(8),
logradouro varchar(45),
numEndereco varchar(10)
);

create table usuario(
idUsuario int primary key auto_increment,
nome varchar(45),
celular char(11),
telefone char(11),
email varchar(45),
senha varchar(45),
fkEmpresa int,
CONSTRAINT chkEmail CHECK (email like ('%@%')),
CONSTRAINT fkUsuarioEmpresa FOREIGN KEY (fkEmpresa) REFERENCES empresa(idEmpresa)
);

-- create table credenciais (
-- idCredenciais int auto_increment,
-- fkUsuario INT,
-- email varchar(45),
-- senha varchar(45),
-- CONSTRAINT pkComposta primary key (idCredenciais, fkUsuario),
-- CONSTRAINT fkCredenciaisUsuario foreign key (fkUsuario) references usuario(idUsuario),
-- CONSTRAINT chkEmail CHECK (email like ('%@%'))
-- );

create table propriedade(
idPropriedade int primary key auto_increment,
nome_fazenda varchar(45),
hectares decimal(6,2),
cep char(9),
tipo_solo varchar(45),
fkEmpresa int,
CONSTRAINT fkEmpresaPropriedade FOREIGN KEY (fkEmpresa) REFERENCES empresa(idEmpresa)
);

create table sensor(
idSensor int primary key auto_increment,
localizacaoInterna varchar(45),
fkPropriedade int,
dataInstalacao datetime ,
CONSTRAINT fkPropriedadeSensor foreign key (fkPropriedade) references propriedade(idPropriedade)
);

create table leitura(
idLeitura int auto_increment,
umidade decimal(4,1),
dataHora datetime default current_timestamp,
fkSensorLeitura int,
CONSTRAINT fkLeituraSensor FOREIGN KEY (fkSensorLeitura) references sensor(idSensor),
CONSTRAINT pkComposta primary key(idLeitura,fkSensorLeitura)
);

create table manutencao(
idManutencao int,
fkSensor int unique,
dataManutencao datetime,
CONSTRAINT pkComposta primary key(idManutencao, fkSensor),
CONSTRAINT fkSensorManutencao foreign key (fkSensor) references sensor(idSensor)
);

insert into empresa (razaoSocial, cnpj) values
('Empresa Batatinha', 12345678000195);

insert into sensor (localizacaoInterna, dataInstalacao) values
('zona 1','2026-10-23'),
('Zona 2','2026-10-23'),
('zona 3','2026-1-23');

insert into propriedade values
(default,'Fazenda Batatinha',20.00,'09371-055','Solo Argiloso',1);

select * from empresa;

select * from usuario;

select * from manutencao;

select * from leitura;

select * from sensor;

select 
    L.umidade,
    S.localizacaoInterna
    case 
        when umidade < 30 then 'Alerta | Umidade abaixo de 30%'
        when umidade > 60 then 'Alerta | Umidade acima de 60%'
        else 'Umidade | Faixa normal'
    end as Alertas
    from leitura as L
    join sensor as S on fkSensorLeitura = idSensor;

update sensor set fkPropriedade = 1 where id = 1;
update sensor set fkPropriedade = 1 where id = 2;
update sensor set fkPropriedade = 1 where id = 3;

insert into propriedade (nome_fazenda, fkEmpresa) values ('Fazenda Firmao', 1);
insert into propriedade (nome_fazenda, fkEmpresa) values ('Fazenda Boa-Vista', 1);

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

UPDATE sensor SET fase = 'Florada'   WHERE localizacaoInterna = 'Zona 1';
UPDATE sensor SET fase = 'Granação'  WHERE localizacaoInterna = 'Zona 2';
UPDATE sensor SET fase = 'Maturação' WHERE localizacaoInterna = 'Zona 3';
