var express = require("express");
var router = express.Router();

var usuarioController = require("../controllers/usuarioController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    usuarioController.cadastrar(req, res);
})

router.post("/autenticar", function (req, res) {
    usuarioController.autenticar(req, res);
});

router.get("/carregarKpis/:idSensor", function (req, res){
    usuarioController.carregarKpis(req, res)
})

router.get("/carregarUmidadeAtual/:idSensor", function (req, res){
    usuarioController.carregarUmidadeAtual(req, res)
})

router.get("/carregarGrafico/:idSensor", function (req, res){
    usuarioController.carregarGrafico(req, res)
})

router.get("/buscarValoresKpis", function(req,res){
    usuarioController.buscarValoresKpis(req,res)
})

router.get("/buscarHistorico/:idSensor", function (req, res) {
    usuarioController.buscarHistorico(req, res);
});

router.get("/buscarKpisComparativo", function (req, res) {
    usuarioController.buscarKpisComparativo(req, res);
});


module.exports = router;