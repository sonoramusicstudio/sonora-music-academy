/* SONORA educational gain/soft-clip worklet. No user audio leaves the device. */
class SonoraGainProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'gain', defaultValue: 1, minValue: 0, maxValue: 4 },
      { name: 'drive', defaultValue: 1, minValue: 0.1, maxValue: 8 },
    ];
  }
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !output || input.length === 0) return true;
    const gain = parameters.gain[0] ?? 1;
    const drive = parameters.drive[0] ?? 1;
    const norm = drive > 1 ? Math.tanh(drive) : 1;
    for (let channel = 0; channel < output.length; channel++) {
      const source = input[Math.min(channel, input.length - 1)];
      const target = output[channel];
      if (!source || !target) continue;
      for (let i = 0; i < target.length; i++) {
        const sample = source[i] * gain;
        target[i] = drive > 1 ? Math.tanh(sample * drive) / norm : sample;
      }
    }
    return true;
  }
}
registerProcessor('sonora-gain-processor', SonoraGainProcessor);
