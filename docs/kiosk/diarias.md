# Funcionalidade: Escolha das Diárias

**Origem:** `rover-ride-rfs.md` (Seções 3 e 6), `requirements.md` (RF-10 a RF-15) e `schemas.md` (Seções 3, 5.2)

**Funcionalidade:** Escolha das Diárias  
**Como** cliente do Lunar Pass,  
**eu quero** conferir a ficha técnica do rover selecionado e escolher entre 1, 2 ou 3 diárias,  
**para que** eu saiba o valor total da locação antes de informar meus dados.

## Cenários

`@N03`
**Cenário:** O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial  
*Regra de origem: RF-11, RF-12, RF-13*  
**Dado** que o rover Orion está disponível com diária de USD 60.00  
**Quando** eu seleciono o rover Orion para alugar  
**Então** a reserva deve iniciar com 1 diária selecionada e total de USD 60.00  
**Quando** eu altero a quantidade para 2 diárias  
**Então** o total exibido deve ser atualizado para USD 120.00  
**Quando** eu altero a quantidade para 3 diárias  
**Então** o total exibido deve ser atualizado para USD 180.00

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| RF-11, RF-12, RF-13 | `@N03` — O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial |
