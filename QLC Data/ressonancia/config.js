// Fonte única dos tempos e curvas compartilhados pelo motor e pelo simulador.
var engineTiming = {
    tickMs: 40, samplesPerPulse: 3, maxStepMs: 100, speedRampSeconds: 0.7,
    armMs: 2300, entryMs: 2800, serviceMs: 1900, returnMs: 2600,
    continuousMs: 1200, protectedMs: 2320, protectedExtraMs: 280,
    paletteMs: 1400, reportMs: 1000, lateMs: 80
};
var resonanceTempo = 5.184;
var stageContrast = [1,.96,.90,.81,.74,.64,.54,.45,.31,.16];
var lightGamma = {par:1.18, cob:1.04, panel:1.26, move:1.22};
var speedLevels = [100, 0, 40, 70, 100, 130];
var paletteAccents = [
    [65,215,1,185], [54,200,1,180], [62,172,1,171],
    [78,170,.90,183], [60,166,.86,178], [68,165,.72,178],
    [74,167,.60,175], [61,158,.49,162], [97,172,.40,168],
    [185,230,.48,156]
];
var stageFadeMs = [440,460,480,520,560,620,680,720,780,840];
var worshipDurations = [1250,880,1080,1650,920,1450];
