import type { ManualContent } from "./types";

export const esManual: ManualContent = {
  title: "Manual de uso detallado",
  subtitle:
    "Todos los sistemas, algoritmos, fórmulas de cálculo y efectos de 'qué pasa si…' en ScienceManager1900.",
  searchPlaceholder: "Buscar en el manual (evidencia, revisión, salario, calibración)...",
  allCategories: "Todo",
  expandAll: "Expandir todo",
  collapseAll: "Contraer todo",
  noResults: "Ninguna sección coincide con tu búsqueda.",
  formulaLabel: "Cálculo / Fórmula",
  effectsLabel: "¿Qué pasa si…?",
  tocLabel: "Ir a la sección",
  sectionCountLabel: "{s} secciones · {n} temas",
  note:
    "Todas las fórmulas proceden directamente de las constantes del motor. La interfaz muestra evidencias y probabilidades de forma cualitativa; estos datos explican con transparencia la mecánica.",
  sections: [
    {
      id: "basics",
      title: "1. Ciclo básico, tiempo y dificultad",
      summary: "Carrera (1900–2026 y, si quieres, hasta 2100), avance semanal, dificultad y puntuación final.",
      items: [
        {
          heading: "Simulación semanal y dificultad",
          body: "Cada paso avanza una semana (t). Progreso, desgaste, fatiga, contratos, salarios y revisiones se calculan al cierre semanal.",
          formula:
            "fecha(t) = 1900-01-01 + t × 7 días | Fácil: 1.50×/1.15×/0.75× | Normal: 1.00× | Difícil: 0.75×/0.85×/1.25×\n" +
            "puntuación = redondear((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
          effects: [
            "En pausa (Espacio) puedes preparar borradores sin coste ni riesgo.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "2. Investigación, mediciones y evidencia bayesiana",
      summary: "Carga de trabajo, protocolos, grupos de error y combinación bayesiana.",
      items: [
        {
          heading: "Umbral de Weibull y progreso",
          body: "Cada medición tiene una carga determinista pero variable.",
          formula:
            "umbral = max(1, redondear(1850 × effort × (-ln(1 - u))^(1/2)))\n" +
            "poder = Σ(fundador: 0.84, contratado: 0.55 + salario/3000) | trabajo = max(1, redondear(1000 × poder^0.8 × workRate × planRate))",
          effects: [
            "Protocolos: Directo (1.00×/1.00×), Comparativo (0.90×/1.00×), Cribado (1.18×/1.14×), Precisión (0.92×/0.84×).",
            "Experimentos ciegos: velocidad 0.80×, sesgo sistemático reducido a la mitad.",
            "Después de 1920, los métodos de la época aumentan planRate: +0.70 en 1945, +0.90 en 1960, +1.10 en 1990. Tu experiencia publicando suma hasta +0.25 y un instrumento de menos de 25 años, +0.20.",
          ],
        },
        {
          heading: "Grupos de error y fórmula bayesiana",
          body: "Las mediciones del mismo dispositivo y época comparten un sesgo sistemático.",
          formula:
            "prior = 0.20 | sesgo = ciego ? 0.175 : 0.35 | logOdds = ln(0.20/0.80) + Σ [ (2×media - 1)/(2×(1/peso + sesgo²)) ]",
          effects: [
            "Evidencia fuerte: p ≥ 0.95 Y al menos 2 grupos de error independientes.",
            "Si p < 0.10, los datos refutan la hipótesis.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Revisión por pares, revistas e ingresos",
      summary: "Tres niveles de revistas, plazos, riesgo de revisión y regalías.",
      items: [
        {
          heading: "Riesgo y regalías",
          body: "Las revistas más selectivas piden más mediciones y evidencia fuerte.",
          formula:
            "objetivo = base + j | duración base = [2, 3, 5] semanas\n" +
            "riesgo = max(0.025, 0.18 + 0.04×j + (grupos < 2 ? 0.09 : 0) - descuento(max 0.12) - min(0.08, lecturas×0.008))",
          effects: [
            "Regalías: [10000, 19000, 30000]; resultados débiles modernos (0.10 ≤ p < 0.80) pagan 0.35×.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Economía, presupuesto, subvenciones y tasa de reserva",
      summary: "Gastos semanales, costes ociosos, ciclos de mercado y financiación.",
      items: [
        {
          heading: "Gastos, subvenciones y reserva",
          body: "Los equipos extra y el personal ocioso generan coste semanal.",
          formula:
            "ocioso: equipo +165/sem | personal +75/sem | proyecto: +420/sem\n" +
            "tasa anual = floor(max(0, caja - 300000×factorIngreso) / 5)",
          effects: [
            "Subvención: base 0.81 (1.ª: 1.00), competitiva 0.44 + prestigio + alianzas×0.035 - crisis×0.14 (máx 0.92; espera 32–48 sem, tras rechazo 8).",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Equipos, desgaste, calibración y reventa",
      summary: "Precisión (σ), averías, calibración y precio de segunda mano.",
      items: [
        {
          heading: "Desgaste y reventa",
          body: "Cada semana activa reduce la condición en 1 punto.",
          formula:
            "σ: [0.86, 0.68, 0.54, 0.50, 0.40, 0.31] | avería ×(1 + (100-cond)/50) | ruido ×(1 + (100-cond)/200)\n" +
            "reventa = precioActual × condición(roto 0.15; 0.20..0.80) × demanda(0.60..1.20) × (descatalogado ? 0.80 : 1)",
          effects: [
            "Reparar (7500) sube a condición 70; calibrar/servicio (3500) sube a 100 y abre un nuevo grupo de error.",
            "Compra de segunda mano: cada temporada (13 semanas) un vendedor ofrece como mucho 2 equipos usados, condición 45–85, precio = precioNuevo × (0.55 + 0.40 × cond/100); se instalan al momento, sin garantía, y siempre cuestan más que la reventa.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personal, especialización, fatiga y contratos",
      summary: "Aprendizaje, bonos, fatiga y ofertas rivales.",
      items: [
        {
          heading: "Especialización y contratos",
          body: "2600 puntos otorgan especialización (+9 bono; +4 desde 1300).",
          formula: "cansado (≥60): 0.85× | desmotivado (<40): 0.90× | contrato: 156 sem | contraoferta: 8×salario",
          effects: [
            "Con motivación + lealtad < 50, los rivales pueden ofertar cada 4 semanas.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Disciplinas, afinidad y requisitos",
      summary: "Enfoque (kinship), coautorías y desbloqueo alternativo.",
      items: [
        {
          heading: "Afinidad y progreso",
          body: "Trabajar en campos cercanos mejora velocidad y precisión.",
          formula: "velocidad = 0.90 + 0.25×kinship (1.15× enfocado, 0.90× disperso) | ruido = 1 - 0.10×kinship",
          effects: [
            "Sin requisito previo: 0.75× velocidad. Tras 2 años el tema se desbloquea igualmente.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Consejo, proveedores, estudiantes y apelaciones",
      summary: "Subvenciones puente, disputas de prioridad, proveedores y cómputo.",
      items: [
        {
          heading: "Proveedores y acciones",
          body: "Meridyen (2 sem, 1.00×, 26 sem garantía), Atlas (4 sem/+8 en crisis, 0.86×, 13 sem), Norte (1 sem, 1.16×, 52 sem + 2 servicios).",
          effects: [
            "Ganar una apelación de prioridad (1200) otorga +2 de reputación.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Sociedad, historia y rivales",
      summary: "Retraso bibliográfico, ética, patentes y estrategias rivales.",
      items: [
        {
          heading: "Factores históricos",
          body: "La comunicación, la ética, las patentes y los errores históricos influyen en cada época.",
          effects: [
            "Tres rivales: seguidor, replicador y divergente.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Referencia rápida: ¿qué pasa si…?",
      summary: "Respuestas directas a los casos más comunes.",
      items: [
        {
          heading: "Situaciones comunes",
          body: "Consulta rápida antes de decidir.",
          effects: [
            "Evidencia inconclusa → Sin reputación y 0.35× de regalías en modo moderno.",
            "Un solo dispositivo → +0.09 riesgo de revisión y rechazo en nivel 2.",
            "Atajos: Espacio (pausa/inicio), Enter (confirmar), Esc (cerrar).",
          ],
        },
      ],
    },
  ],
};
