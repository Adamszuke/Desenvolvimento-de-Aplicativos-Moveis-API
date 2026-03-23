// 1. Importar Express
const express = require('express');

// 2. Importar dados dos produtos
const produtos = require('./produtos.json').produtos;

// MIDDLEWARE ESSENCIAL - Adicione SEMPRE no início!
app.use(express.json());

// Agora você pode acessar req.body em qualquer rota POST
app.post('/api/produtos', (req, res) => {
    console.log(req.body); // Objeto JavaScript pronto!
});

// 2. Criar aplicação
const app = express();

// 3. Definir porta
const PORT = 3000;

// 4. Middleware para JSON
app.use(express.json());

// 5. Criar primeiro endpoint
app.get('/', (req, res) => {
    res.json({
        mensagem: '🎉 Minha primeira API funcionando!',
        status: 'sucesso',
        timestamp: new Date().toISOString()
    });
});

// GET /api/produtos - Listar todos
app.get('/api/produtos', (req, res) => {
    // Retorna o array completo
    res.json(produtos);
});

app.get('/api/produtos/:id', (req, res) => {
    // 1. Pegar ID da URL
    const id = parseInt(req.params.id);
    
    // 2. Buscar produto no array
    const produto = produtos.find(p => p.id === id);
    
    // 3. Verificar se encontrou
    if (!produto) {
        return res.status(404).json({ 
            erro: "Produto não encontrado" 
        });
    }
    
    // 4. Retornar produto encontrado
    res.json(produto);
});

// GET /api/produtos?categoria=Informática&preco_max=500
app.get('/api/produtos', (req, res) => {
    // 1. Pegar query parameters
    const { 
        categoria, preco_max, preco_min, 
        ordem, direcao,
        pagina = 1,      // Página padrão: 1
        limite = 10     // Itens por página: 10
    } = req.query;
    
    // 2. Começar com todos os produtos
    let resultado = produtos;
    
    // 3. Aplicar filtro de categoria (se fornecido)
    if (categoria) {
        resultado = resultado.filter(p => p.categoria === categoria);
    }
    
    // 4. Aplicar filtro de preço máximo
    if (preco_max) {
        resultado = resultado.filter(p => p.preco <= parseFloat(preco_max));
    }
    
    // 5. Aplicar filtro de preço mínimo
    if (preco_min) {
        resultado = resultado.filter(p => p.preco >= parseFloat(preco_min));
    }

    // Ordenação
    if (ordem) {
        resultado = resultado.sort((a, b) => {
            if (ordem === 'preco') {
                // Ordenar por preço
                return direcao === 'desc' 
                    ? b.preco - a.preco  // Decrescente
                    : a.preco - b.preco; // Crescente
            }
            
            if (ordem === 'nome') {
                // Ordenar por nome (alfabético)
                return direcao === 'desc'
                    ? b.nome.localeCompare(a.nome)
                    : a.nome.localeCompare(b.nome);
            }
        });
    }
    const paginaNum = parseInt(pagina);
    const limiteNum = parseInt(limite);
    
    const inicio = (paginaNum - 1) * limiteNum;
    const fim = inicio + limiteNum;
    
    const paginado = resultado.slice(inicio, fim);
    
    // 6. Retornar com metadados
    res.json({
        dados: paginado,
        paginacao: {
            pagina_atual: paginaNum,
            itens_por_pagina: limiteNum,
            total_itens: resultado.length,
            total_paginas: Math.ceil(resultado.length / limiteNum)
        }
    });
});




// 6. Endpoint de informações
app.get('/info', (req, res) => {
    res.json({
        nome: 'Minha API REST',
        versao: '1.0.0',
        autor: 'Seu Nome'
    });
});

// 7. Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});