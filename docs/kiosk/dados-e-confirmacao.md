# Funcionalidade: Dados do Cliente e Confirmação

**Origem:** `rover-ride-rfs.md` (Seções 3, 7, 11), `requirements.md` (RF-16 a RF-24, RF-40, RF-45, 4.1, 4.2) e `schemas.md` (Seções 4, 5)

**Funcionalidade:** Dados do Cliente e Confirmação  
**Como** cliente do Lunar Pass,  
**eu quero** informar meus dados válidos e confirmar a locação do rover escolhido,  
**para que** minha reserva seja registrada com pagamento na retirada.

## Fluxo principal e navegação

`@N05`
**Esquema do Cenário:** Depois da reserva, o rover fica indisponível no catálogo  
*Regra de origem: Regra 4.1*  
**Dado** que o rover Orion está disponível com diária de USD 60.00  
**E** eu tenho dados válidos de cliente maior de 18 anos sem reserva confirmada  
**Quando** eu escolho o rover Orion por \<diarias\>  
**E** confirmo a reserva com meus dados  
**Então** minha reserva deve ser confirmada com pagamento na retirada  
**E** o rover Orion deve passar a constar como indisponível no catálogo

**Exemplos:**

| diarias |
|---|
| 1 diária |
| 2 diárias |
| 3 diárias |

## Validação dos dados do cliente

**Contexto:**  
**Dado** que o rover Tycho XR está disponível  
**E** eu iniciei uma reserva para esse rover com 1 diária

`@N06`
**Cenário:** Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa  
*Regra de origem: RF-20*  
**Quando** eu tento confirmar a reserva informando uma data de nascimento em que completarei 18 anos apenas no dia seguinte à data atual e demais dados válidos  
**Então** a reserva não deve ser confirmada  
**E** eu devo ser informado de que "O piloto precisa ter 18 anos ou mais."  
**E** os demais dados preenchidos devem ser mantidos para correção  
**Quando** eu corrijo a data de nascimento para completar exatamente 18 anos na data atual e confirmo novamente  
**Então** minha reserva deve ser confirmada com sucesso

`@N07`
**Esquema do Cenário:** Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados  
*Regra de origem: RF-17, RF-19, Regra 4.2*  
**Quando** eu tento confirmar a reserva informando \<campo\> com \<valor\> e demais dados válidos  
**Então** o resultado da validação deve ser \<resultado\>  
**E** em caso de recusa, o campo inválido deve ser indicado e os demais dados preenchidos devem ser mantidos para correção

**Exemplos:**

| campo | valor | resultado |
|---|---|---|
| nome completo | 3 caracteres | reserva confirmada |
| nome completo | 120 caracteres | reserva confirmada |
| nome completo | 2 caracteres | recusada por tamanho |
| nome completo | 121 caracteres | recusada por tamanho |
| passaporte | 5 caracteres | reserva confirmada |
| passaporte | 30 caracteres | reserva confirmada |
| passaporte | 4 caracteres | recusada por tamanho |
| passaporte | 31 caracteres | recusada por tamanho |
| e-mail | formato inválido | recusada por e-mail inválido |

`@N08`
**Cenário:** Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos  
*Regra de origem: RF-21, RF-23*  
**Dado** que já existe uma reserva confirmada para o passaporte "BR1234567"  
**Quando** eu tento confirmar uma nova reserva para o rover Tycho XR utilizando o passaporte "BR1234567" e demais dados válidos  
**Então** a reserva não deve ser confirmada  
**E** eu devo ser informado de que "Este passaporte já possui uma locação."  
**E** os dados preenchidos devem ser mantidos para correção  
**E** o rover Tycho XR deve continuar disponível

## Concorrência, duplicidade e falhas

`@N09`
**Cenário:** O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada  
*Regra de origem: RF-21, Regra 4.1*  
**Dado** que eu iniciei a reserva do rover Orion e estou preenchendo meus dados  
**E** outro cliente confirmou a reserva do rover Orion antes de eu concluir  
**Quando** eu tento confirmar minha reserva com dados válidos  
**Então** minha reserva deve ser recusada com uma mensagem explicando que o rover não está mais disponível  
**E** meus dados preenchidos devem ser mantidos

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| Regra 4.1 | `@N05` — Depois da reserva, o rover fica indisponível no catálogo; `@N09` — O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada |
| RF-20 | `@N06` — Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa |
| RF-17, RF-19, Regra 4.2 | `@N07` — Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados |
| RF-21, RF-23 | `@N08` — Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos |
| RF-21 | `@N09` — O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada |
