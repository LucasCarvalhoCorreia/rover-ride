# Funcionalidade: Consulta de Reserva

**Origem:** `rover-ride-rfs.md` (Seções 9, 11, 12.3), `requirements.md` (RF-32 a RF-38, 4.1, 4.2) e `schemas.md` (Seções 5.2, 5.3)

**Funcionalidade:** Consulta de Reserva  
**Como** cliente do Lunar Pass,  
**eu quero** localizar minha reserva confirmada pelo passaporte ou pelo código da reserva,  
**para que** eu possa conferir o recibo e apresentar o código na retirada do rover.

## Cenários

`@N10`
**Esquema do Cenário:** A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas  
*Regra de origem: RF-32, RF-34, RF-36*  
**Dado** que existe uma reserva confirmada para o cliente "Ana Souza" com passaporte "BR1234567" e código "LR-5DX44R"  
**Quando** eu consulto a reserva informando \<identificador\>  
**Então** eu devo visualizar o recibo completo dessa reserva sob o título "Sua reserva"  
**E** sem exibir e-mail nem data de nascimento

**Exemplos:**

| identificador |
|---|
| "LR-5DX44R" |
| "lr-5dx44r" |
| "  LR-5DX44R  " |
| "BR1234567" |
| "br1234567" |
| "  br1234567  " |

`@N11`
**Esquema do Cenário:** A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada"  
*Regra de origem: RF-35, RF-37*  
**Dado** que existe uma reserva confirmada com código "LR-5DX44R" e passaporte "BR1234567"  
**E** existe uma reserva cancelada com código "LR-CANC01" e passaporte "BR9999999"  
**Quando** eu consulto a reserva informando \<identificador\>  
**Então** nenhuma reserva deve ser exibida  
**E** eu devo ser informado de que "Nenhuma reserva encontrada"

**Exemplos:**

| identificador |
|---|
| "5DX44R" |
| "LR-CANC01" |
| "BR9999999" |

`@N12`
**Cenário:** A consulta exige o campo preenchido  
*Regra de origem: RF-33*  
**Dado** que estou iniciando uma consulta de reserva  
**Quando** eu tento consultar sem informar passaporte nem código da reserva  
**Então** a consulta não deve ser realizada  
**E** eu devo ser orientado a preencher um identificador para buscar

`@B3`
**Cenário:** Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade  
*Regra de origem: Regra 4.2*  
**Dado** que existe uma reserva confirmada para "Ana Souza" com código "LR-ABC123" e passaporte "BR1111111"  
**E** existe outra reserva confirmada para "Bruno Lima" com código "LR-XYZ999" e passaporte "LR-ABC123"  
**Quando** eu consulto a reserva informando "LR-ABC123"  
**Então** eu devo visualizar a reserva de código "LR-ABC123" pertencente a "Ana Souza"

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| RF-32, RF-34, RF-36 | `@N10` — A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas |
| RF-35, RF-37 | `@N11` — A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada" |
| RF-33 | `@N12` — A consulta exige o campo preenchido |
| Regra 4.2 | `@B3` — Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade |
