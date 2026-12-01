# Funcionalidade: Catálogo da Frota

**Origem:** `rover-ride-rfs.md` (Seções 4 e 5), `requirements.md` (RF-04 a RF-09) e `schemas.md` (Seções 3, 5.1, 5.3)

**Funcionalidade:** Catálogo da Frota  
**Como** cliente do Lunar Pass,  
**eu quero** visualizar todos os rovers cadastrados em ordem de preço e disponibilidade,  
**para que** eu possa escolher um rover disponível para alugar.

## Cenários

`@N01`
**Cenário:** O catálogo mostra os 10 rovers em ordem crescente de diária  
*Regra de origem: RF-04, RF-05*  
**Dado** que existem 10 rovers cadastrados no sistema  
**Quando** eu acesso o catálogo da frota  
**Então** todos os 10 rovers devem ser listados em ordem crescente de valor da diária, utilizando o código do rover como critério de desempate

`@N02`
**Cenário:** Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido  
*Regra de origem: RF-08*  
**Dado** que o rover Orion já possui uma reserva confirmada  
**Quando** eu acesso o catálogo da frota  
**Então** o rover Orion deve permanecer visível identificado como "Indisponível" e sem valor de diária  
**E** não deve ser possível selecioná-lo para uma nova reserva

## Rastreabilidade

| Regra / Requisito | Cenários |
|---|---|
| RF-04, RF-05 | `@N01` — O catálogo mostra os 10 rovers em ordem crescente de diária |
| RF-08 | `@N02` — Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido |
