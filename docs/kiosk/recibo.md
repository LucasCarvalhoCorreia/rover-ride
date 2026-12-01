# Funcionalidade: Recibo da Reserva

**Origem:** `rover-ride-rfs.md` (Seção 8), `requirements.md` (RF-24 a RF-31, RF-44, 4.1) e `schemas.md` (Seções 5.1, 5.3)

**Funcionalidade:** Recibo da Reserva  
**Como** cliente do Lunar Pass,  
**eu quero** visualizar o comprovante completo da minha reserva confirmada e encerrar o atendimento,  
**para que** eu tenha o código de confirmação para apresentar na retirada do rover.

## Cenários

`@N04`
**Esquema do Cenário:** A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento  
*Regra de origem: RF-24 a RF-28*  
**Dado** que o rover Orion está disponível com diária de USD 60.00  
**Quando** eu confirmo a reserva do rover Orion por \<diarias\> com nome "Ana Souza", passaporte "br1234567", e-mail "ana.souza@example.com" e nascimento "14/03/1990"  
**Então** devo receber o recibo com a mensagem "Reserva confirmada!", data e hora, código da reserva, modelo e código do rover, \<diarias\>, diária de USD 60.00, total \<total\>, "Ana Souza" sob o rótulo "Piloto", passaporte "BR1234567" em maiúsculas, "Pagamento na retirada" e a orientação de apresentar o código na retirada  
**E** o recibo não deve exibir o e-mail nem a data de nascimento

**Exemplos:**

| diarias | total |
|---|---|
| 1 diária | USD 60.00 |
| 2 diárias | USD 120.00 |
| 3 diárias | USD 180.00 |

`@B2`
**Cenário:** O recibo volta sozinho ao início depois de 60 s  
*Regra de origem: RF-31*  
**Dado** que eu acabei de confirmar uma reserva e estou visualizando o recibo  
**Quando** se passam 60 segundos sem que eu conclua manualmente  
**Então** o aviso de inatividade não deve ser exibido durante essa espera  
**E** o totem deve retornar automaticamente ao início ao completar os 60 segundos

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| RF-24 a RF-28 | `@N04` — A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento |
| RF-31 | `@B2` — O recibo volta sozinho ao início depois de 60 s |
