// SONORA custom AudioWorklet processor — educational soft-clip / saturation stage.
// Runs on the audio rendering thread; falls back to native WaveShaperNode if unavailable.
class SonoraSaturationProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'drive', defaultValue: 0, minValue: 0, maxValue: 24, automationRate: 'k-rate' },
      { name: 'mix', defaultValue: 1, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }

  constructor() {
    super();
    this.peak = 0;
    this.port.onmessage = (event) => {
      if (event.data && event.data.type === 'resetPeak') this.peak = 0;
    };
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !input.length || !output || !output.length) return true;
    const drive = parameters.drive[0];
    const mix = parameters.mix[0];
    const gain = Math.pow(10, drive / 20);
    const channels = Math.min(input.length, output.length);
    let localPeak = this.peak;
    for (let ch = 0; ch < channels; ch++) {
      const inCh = input[ch];
      const outCh = output[ch];
      for (let i = 0; i < outCh.length; i++) {
        const dry = inCh[i] || 0;
        const wet = Math.tanh(dry * gain) / Math.max(1, Math.tanh(gain));
        const sample = dry * (1 - mix) + wet * mix;
        outCh[i] = Math.max(-0.999, Math.min(0.999, sample));
        localPeak = Math.max(localPeak, Math.abs(outCh[i]));
      }
    }
    this.peak = localPeak;
    return true;
  }
}

registerProcessor('sonora-saturation', SonoraSaturationProcessor);
