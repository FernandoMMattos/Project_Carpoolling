## **Especificação Funcional: Plataforma de Caronas Universitárias (MVP)** 

## **1. Visão Geral do Projeto** 

O objetivo do projeto é desenvolver uma plataforma web responsiva ou aplicativo que conecte estudantes da mesma instituição de ensino para a realização de caronas solidárias. A solução visa otimizar o uso do estacionamento do campus, reduzir custos de deslocamento e aproximar alunos que realizam trajetos semelhantes

Para o MVP (Mínimo Produto Viável), o foco exclusivo é a **conexão (matching)** entre os usuários. A negociação, conversas e organização final da viagem ocorrerão diretamente via WhatsApp

## **2. Fluxo de Funcionamento e Regras de Negócio** 

- **Acesso:** O estudante acessa a plataforma e realiza o cadastro ou login seguro. 

- **Perfil Flexível e Rotas:** O usuário informa seu bairro de origem e detalha sua rotina. Considerando a dinâmica irregular da faculdade, para **cada dia da semana** , o aluno informa seus horários exatos de ida e volta, e define se será **Motorista** ou **Passageiro** naquele dia específico. 

- **Algoritmo de Match:** O sistema avalia os dados diários, conectando pessoas do mesmo bairro/rota que possuem horários compatíveis e papéis complementares no mesmo dia. 

- **Conexão Direta:** O usuário visualiza os matches disponíveis em um painel e clica para abrir uma conversa no WhatsApp do colega. 

## **3. Arquitetura de Páginas (Estrutura do Site)** 

## **Tela 1: Landing Page (Página Inicial / Institucional)** 

- Proposta de valor clara (Economia de tempo e dinheiro, menos estresse com vagas). 

- Passo a passo simples de como funciona. 

- Botão de chamada (CTA): "Cadastre-se e encontre sua carona". 

## **Tela 2: Autenticação (Login e Cadastro)** 

- Campos para Login (E-mail e Senha) ou Autenticação Rápida (ex: Google). 

- Formulário de Primeiro Acesso (Nome, E-mail, Senha e WhatsApp). 

## **Tela 3: Configuração do Perfil e Grade Semanal (Dashboard de Setup)** 

Esta é a tela principal de alimentação de dados para o algoritmo. 

- **Localização:** Campo seletor para definir o bairro de origem. 

- **Configuração Rápida (Atalho):** Botões do tipo "Serei sempre Passageiro" ou "Serei sempre Motorista". Ao clicar, o sistema preenche automaticamente o papel em todos os dias da semana, poupando tempo do usuário. 

- **Grade Diária Detalhada:** Uma interface onde o aluno configura dia a dia (Segunda a Sexta/Sábado). Em cada dia ativo, ele deve definir: 

   - O **Papel** daquele dia (Motorista ou Passageiro). 

   - O **Horário exato de Ida** à faculdade. 

   - O **Horário exato de Volta** para casa. 

## **Tela 4: Painel Principal (Dashboard de Matches)** 

- Exibição em formato de cartões (cards) dos usuários compatíveis. 

- Cada cartão mostra: Nome, bairro e a interseção exata ("Compatível na Terça - Você é Passageiro e ele é Motorista, ida às 07h e volta às 13h"). 

- Botão de Ação: "Chamar no WhatsApp" com uma mensagem pré-pronta. 

## **4. Modelagem de Dados (Variáveis do Banco de Dados)** 

Para suportar a flexibilidade de papéis e horários distintos por dia da semana, a estrutura de banco de dados precisará ser ligeiramente mais relacional. 

## **Tabela 1: Usuarios (Dados Cadastrais)** 

|**Campo**|**Tipo**|**Descrição**|
|---|---|---|
|id_usuario | PK | Identifcador único do aluno|
|nome_completo | Texto | Nome do usuário|
|genero | Texto | Gereno do usuário |
|email | Texto | Identifcador de login|
|whatsapp_numero | Texto | Número com código de área|
|numero_de_matricula | Texto | Numero de matricula do usuario|
|curso | Enum | Curso do usuário|
|semestre | Enum | Semestre atual do usuário|
|bairro_origem | Texto ID | Local de partida|
|atalho_papel_padrao | Enum | Sempre Motorista / Sempre Passageiro / Misto (para pré-seleção na UI)|

**Tabela 2: Horarios_Diarios (Grade Dinâmica)** 

|**Campo**|**Tipo**|**Descrição**|
|---|---|---|
|id_horario | PK | Identifcador único do registro|
|id_usuario | FK | Vinculado à tabela de Usuários|
|dia_semana | Enum | Segunda, Terça, Quarta, Quinta, Sexta, Sábado|
|papel_do_dia | Enum | "Motorista" ou "Passageiro" naquele dia específco|
|horario_ida | Time | Horário que a pessoa vai para o campus|
|horario_volta | Time | Horário que a pessoa sai do campus|

**Tabela 3: Interacoes (Auditoria e Métricas do MVP)** 

|**Campo**|**Tipo**|**Descrição**|
|---|---|---|
|id_interacao | PK | Identifcador da ação|
|id_usuario_origem | FK | Usuário que clicou no contato|
|id_usuario_destino | FK | Usuário que recebeu o contato|
|data_hora_clique | Timestamp | Momento em que o botão do WhatsApp foi acionado|