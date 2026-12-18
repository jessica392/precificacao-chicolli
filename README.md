# Precificacao Chicolli

Crie um app web em português do Brasil chamado "Precificação · Instituto Chicolli", feito pela JV Gestão de Negócios (consultoria). A dona da clínica (odontologia/estética, HOF) vai usar sozinha para ir preenchendo aos poucos os dados que faltam: despesas fixas, custo de insumos, fichas técnicas por procedimento e preços. Precisa ser MUITO fácil, para quem não é técnica: telas limpas, botões grandes, edição direto na linha (clicou, digitou, salvou automaticamente), funciona bem no celular. Valores em R$ no formato brasileiro (1.234,56), percentuais com vírgula.

IDENTIDADE VISUAL (JV): verde petróleo escuro #0B211B (fundo do topo/menu), verde #163F31 (títulos e botões principais), dourado #C8A24A (destaques e detalhes), fundo claro #F2F2EF, cartões #FAFAF8, bordas #D9DCD5. Títulos em serifa elegante (Cormorant Garamond) só no topo; resto em Manrope; números em fonte mono (IBM Plex Mono). Rodapé: "JV Gestão de Negócios · Somente a gestão liberta."

LOGIN E ACESSO (importante, aplicar no banco):
- Login por e-mail (link mágico ou senha). 
- Tabela `allowed_emails` (email text único, guardado em minúsculas). Já cadastrar: jessica@jvgestaodenegocios.com. Só quem está nessa tabela entra no app. A verificação acontece no LOGIN (ao entrar/ao carregar a sessão), não na criação da conta: se o e-mail logado (em minúsculas) não estiver na lista, mostrar "Acesso não liberado. Fale com a JV." e fazer logout.
- Row-level security em TODAS as tabelas de dados: SELECT/INSERT/UPDATE/DELETE permitidos só se lower(auth.jwt()->>'email') existir em allowed_emails. A tabela allowed_emails: leitura e escrita só para lower(auth.jwt()->>'email') = 'jessica@jvgestaodenegocios.com'.
- Tela "Acessos" visível só para a Jéssica, para adicionar/remover e-mails liberados.
- Todos os usuários liberados veem e editam os mesmos dados (é uma clínica só).

MENU (abas): Início · Despesas fixas · Insumos · Fichas técnicas · Preços · Negociação · Parâmetros.

1) INÍCIO — "O que falta preencher": cartões com contagem e link direto para cada pendência: insumos sem custo (custo vazio ou 0), despesas fixas com valor 0, procedimentos sem ficha técnica, procedimentos sem preço, parâmetros não preenchidos (horas de cadeira). Barra de progresso geral "% preenchido". Também KPIs: total de despesas fixas/mês, custo da hora clínica, deduções sobre o preço (%), quantos procedimentos estão abaixo do preço ideal.

2) DESPESAS FIXAS — lista com descrição, categoria (Pessoal, Estrutura, Marketing, Administrativo, Impostos e taxas, Seguros, Outros), valor mensal, campo "revisar" (checkbox) e observação. Adicionar/excluir/reordenar. Total no topo. Linhas com valor 0 destacadas como "pendente". Já carregar (valores mensais em R$):
Energia 757; Pro labore 40000; Condomínio sala 03 397; Água 147; Condomínio sala 04 378,29; IPTU sala 03 38,74; IPTU sala 04 38,74; Internet + telefone fixo 99; Plano de telefone e celular 257,40; Garagem carro 178 (revisar); Garagem 2 motos 74 (revisar); Estacionamento consultório 650; Software Simples Dental 349,90; CRM Kommo 486; Aluguel propaganda (shopping) 220; Social media (Amanda) 460; Cesta básica 600 (revisar); Marketing (Jonathan) 2500; Contador CNPJ1 600; Contador CNPJ2 450; FGTS1 1338; Previdência1 2438; Previdência2 179; Salário secretária (Simoni) 4000; Salário secretária (Talia) 4000; Salário (Daniela) 4000; Pedro Kommo 350; Lixo 155; Supermercado 800 (revisar); Taxa de reforma 152; Imposto da prefeitura 0; CRO 0; Licença 0; Alvará 0; Seguro dos aparelhos 0; Seguro do consultório 0; Seguro RC 0.
Observação nas marcadas "revisar": "Confirmar com a JV se é despesa da clínica."

3) INSUMOS (catálogo de materiais) — nome, categoria, unidade de uso (unidade, ml, g, par…), custo por unidade de uso, fornecedor, observação. Busca e filtro por categoria e "sem custo". Alterar o custo aqui atualiza automaticamente todas as fichas técnicas que usam o insumo. Já carregar (custo por unidade; "—" = deixar vazio/pendente):
Materiais gerais: Algodão 0,14; Gaze estéril 0,06; Gaze não estéril 0,06; Compressa estéril —; Cotonete 0,04; Lenço umedecido 0,37; Lenço de papel 0,12; Papel-toalha 0,10; Água micelar 0,10; Sabonete facial/solução de limpeza 0,10; Soro fisiológico 0,9% 2,00; Clorexidina aquosa 0,10 (obs: conferir valor); Clorexidina alcoólica 0,10 (obs: conferir valor); Álcool 70% 0,10; Touca descartável 0,12; Máscara cirúrgica 0,50; Luvas de procedimento (par) 0,60; Luvas estéreis (par) 1,85; Kit cirúrgico 30,00; Babador descartável 0,20; Campo descartável 0,20; Campo estéril 30,00; Protetor de maca/lençol descartável —; Filme plástico/barreira —; Micropore/fita —; Curativo adesivo —; Copo descartável —; Cuba descartável —; Espátula descartável —; Saco para lixo infectante 0,10; Coletor de perfurocortantes 5,72.
Anestesia e aplicação: Anestésico tópico 0,20; Lidocaína injetável 3,00; Tubete anestésico 4,20; Agulha odontológica curta 0,40; Agulha odontológica longa 0,40; Seringa carpule —; Seringa 1 ml 1,32; Seringa 3 ml 0,10 (obs: conferir valor); Seringa 5 ml —; Seringa 10 ml 0,60; Seringa 20 ml 1,30; Seringa de insulina —; Seringa Luer Lock —; Agulhas 18G/21G/22G 0,31; Agulhas 25G/27G/30G/32G 0,27; Cânulas 18G/21G/22G 10,00; Cânulas 25G/27G 10,00; Conectores estéreis 1,05.
Produtos: Ácido hialurônico (por seringa/ml) 200,00; Toxina botulínica (por frasco) 135,00; Hialuronidase 58,00; Bioestimulador 350,00; Skinbooster — (obs: anotado "40 ml", confirmar preço e unidade); Diluente da toxina —; Lápis dermográfico —; Compressa fria —.

4) FICHAS TÉCNICAS — uma ficha por procedimento: nome, data, e itens (escolher insumo do catálogo com busca + quantidade). Mostra custo de cada linha e total "Custo de insumos por atendimento". Botões: Nova ficha, Duplicar, Excluir. Aviso quando a ficha usa insumo sem custo. Já criar fichas-rascunho (quantidades sugeridas, a clínica ajusta): 
- Toxina botulínica: Toxina botulínica 1 frasco; Seringa de insulina 3; Agulhas 25G-32G 1; Soro fisiológico 1; Algodão 6; Luvas de procedimento 1 par; Máscara cirúrgica 1; Touca 1; Clorexidina alcoólica 1.
- Preenchimento ácido hialurônico (1 ml): Ácido hialurônico 1; Cânulas 25G/27G 1; Agulhas 18G-22G 1; Seringa 1 ml 1; Tubete anestésico 1; Agulha odontológica curta 1; Luvas estéreis 1 par; Campo estéril 1; Clorexidina alcoólica 1; Gaze estéril 5; Máscara 1; Touca 1.
- Bioestimulador: Bioestimulador 1; Seringa 10 ml 2; Conectores estéreis 1; Cânulas 25G/27G 1; Agulhas 18G-22G 1; Lidocaína injetável 1; Luvas estéreis 1 par; Campo estéril 1; Clorexidina alcoólica 1; Gaze estéril 5; Máscara 1; Touca 1.
- Skinbooster: Skinbooster 1; Agulhas 25G-32G 2; Anestésico tópico 1; Luvas de procedimento 1 par; Gaze estéril 5; Máscara 1; Touca 1.
- Hialuronidase: Hialuronidase 1; Seringa de insulina 2; Agulhas 25G-32G 2; Luvas de procedimento 1 par; Gaze estéril 3; Máscara 1.

5) PREÇOS — tabela por procedimento: nome, preço atual (pode ficar vazio), horas de cadeira, ficha técnica (selecionar) ou insumos digitados à mão. Calcula:
- custo da hora clínica = soma das despesas fixas ÷ horas de cadeira por mês;
- deduções = impostos% + taxa média de cartão% + comissões%;
- base = insumos + horas × hora clínica;
- Preço mínimo = base ÷ (1 − deduções); Preço ideal = base ÷ (1 − deduções − margem-alvo);
- margem atual = (preço × (1 − deduções) − base) ÷ preço; lucro por hora = (preço × (1 − deduções) − insumos) ÷ horas − hora clínica;
- Situação (chip colorido): "Definir preço" (cinza), "Abaixo do mínimo" (vermelho), "Abaixo do ideal" (âmbar), "Saudável" (verde).
Já criar procedimentos ligados às fichas acima, sem preço, 1 hora cada. Botão "Exportar para Excel (CSV)".

6) NEGOCIAÇÃO — simulador para a recepção: escolher maquininha/bandeira, procedimento, valor negociado e forma (Pix/dinheiro, débito, crédito 1x a 12x). Mostra lucro da venda, veredito (Não vender / Aceitável abaixo do ideal / Venda saudável) e uma tabela com o lucro em cada número de parcelas. Lucro = valor × (1 − impostos − comissões − taxa da forma) − base. Tabela de taxas editável (tela própria) por maquininha e bandeira, com faixas: Débito, Crédito à vista, Parcelado 2 a 6x, Parcelado 7 a 12x. Já cadastrar Sicredi: Visa e Mastercard: débito 0,75%, à vista 1,60%, 2–6x 2,10%, 7–12x 2,10%. Elo e Cabal: débito 1,75%, à vista 2,90%, 2–6x 3,85%, 7–12x 3,85%. Amex: sem débito, à vista 2,90%, 2–6x 3,85%, 7–12x 3,85%. Observação: "Taxas do contrato Sicredi. Confirmar se o parcelado tem antecipação."

7) PARÂMETROS — horas de cadeira por mês (vazio, pendente), impostos sobre a receita % (vazio, pendente), taxa média de cartão % (padrão 2,0), comissões % (padrão 0), margem-alvo do preço ideal % (padrão 25). Explicação curta de cada campo em linguagem simples.

Detalhes: salvar automaticamente com indicação discreta "Salvo"; confirmar antes de excluir; estados vazios amigáveis; tudo recalcula na hora. Não use o nome "Orbit" em lugar nenhum.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://precificacao-chicolli.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/afa7eda7-e955-48a1-b2c8-dc3f5b5369d1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
