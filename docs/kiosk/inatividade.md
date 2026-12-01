# Funcionalidade: Controle de Inatividade

**Origem:** `rover-ride-rfs.md` (Seção 10) e `requirements.md` (RF-41 a RF-44)

**Funcionalidade:** Controle de Inatividade  
**Como** responsável pela operação do totem Rover Ride,  
**eu quero** que atendimentos abandonados sejam encerrados automaticamente após um período de ociosidade,  
**para que** dados não confirmados sejam descartados e o totem fique disponível para o próximo cliente.

## Cenários

`@B1`
**Cenário:** Depois de 75 s sem toque aparece "Ainda está aí?" e, sem resposta em 15 s, o Kiosk volta ao início  
*Regra de origem: RF-41 a RF-43*  
**Dado** que eu iniciei uma reserva fora do início do totem e estou na etapa de informar meus dados  
**Quando** se passam 75 segundos sem nenhuma interação minha com o totem  
**Então** devo ser questionado com o aviso "Ainda está aí?" e contagem regressiva de 15 segundos para continuar ou recomeçar  
**Quando** se passam os 15 segundos da contagem sem resposta minha  
**Então** a reserva não confirmada deve ser descartada e o Kiosk deve retornar ao início

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| RF-41 a RF-43 | `@B1` — Depois de 75 s sem toque aparece "Ainda está aí?" e, sem resposta em 15 s, o Kiosk volta ao início |
