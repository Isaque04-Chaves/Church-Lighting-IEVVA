// Universo interno 3, fixture 42, índices 6–11. Nenhuma saída física.
function performanceWindow(start, sequence) {
    return {start:start, sequence:sequence, frames:0, peak:0, work:0, late:0, rejected:0};
}
function recordPerformance(now, interval, unstable, black) {
    if (now < report.start) report = performanceWindow(now, report.sequence);
    report.frames++;
    report.peak = Math.max(report.peak, interval);
    report.work = Math.max(report.work, Date.now() - now);
    if (interval > engineTiming.lateMs) report.late++;
    if (unstable) report.rejected++;
    var span = now - report.start;
    if (span < engineTiming.reportMs) return;

    // O último byte marca a nova janela. Zero indica ausência de amostra.
    var sequence = report.sequence % 127 + 1;
    var data = [Math.round(report.frames * 1000 / span), report.peak,
                report.work, report.late, report.rejected, sequence + (black ? 128 : 0)];
    for (var i = 0; i < data.length; i++) {
        Engine.setFixture(42, 6+i, Math.min(255, data[i]));
    }
    report = performanceWindow(now, sequence);
}
