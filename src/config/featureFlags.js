const FLAGS = {
  enableNewI18nPipeline: false,
  enableKpiEngineV2: false,
  enableUltrawideHalfPanePolicy: false,
  enableDescriptionNormalizationV2: false,
  enableAiForecastPage: false,
  enableAiBatchRiskEngine: false,
  enableAiCopilotRecommendations: false
};

export function isFeatureEnabled(key) {
  return Object.hasOwn(FLAGS, key) && FLAGS[key] === true;
}

export function getFeatureFlags() {
  return { ...FLAGS };
}
