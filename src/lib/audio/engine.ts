export class AudioEngine {
  audio = new Audio(); context: AudioContext | null = null; analyser: AnalyserNode | null = null; source: MediaElementAudioSourceNode | null = null; url = ''; frequency = new Uint8Array(1024); waveform = new Uint8Array(2048); levels = { bass:0, mid:0, high:0, amplitude:0 }; peak = .15;
  stream: MediaStream | null = null; streamSource: MediaStreamAudioSourceNode | null = null; streamAnalyser: AnalyserNode | null = null; onShareEnd: (() => void) | null = null;
  async share() {
    if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Audio sharing is not supported in this browser.');
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    if (!stream.getAudioTracks().length) { stream.getTracks().forEach(track => track.stop()); throw new Error('No audio was shared. Choose a tab or screen and enable Share audio.'); }
    try {
      if (!this.context) this.context = new AudioContext();
      await this.context.resume();
      this.stopShare();
      this.audio.pause();
      this.stream = stream;
      this.streamAnalyser = this.context.createAnalyser();
      this.streamAnalyser.fftSize = 2048;
      this.streamAnalyser.smoothingTimeConstant = .8;
      this.streamSource = this.context.createMediaStreamSource(stream);
      // Analyse the captured audio without routing it to speakers a second time.
      this.streamSource.connect(this.streamAnalyser);
      stream.getTracks().forEach(track => track.addEventListener('ended', () => { if (this.stream === stream) { this.stopShare(); this.onShareEnd?.(); } }, { once: true }));
    } catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
  }
  stopShare() { const stream = this.stream; this.stream = null; this.streamSource?.disconnect(); this.streamAnalyser?.disconnect(); this.streamSource = null; this.streamAnalyser = null; stream?.getTracks().forEach(track => track.stop()); }
  async start() {
    this.stopShare();
    if (!this.context) this.context = new AudioContext();
    if (!this.source) { this.analyser = this.context.createAnalyser(); this.analyser.fftSize = 2048; this.analyser.smoothingTimeConstant = .8; this.source = this.context.createMediaElementSource(this.audio); this.source.connect(this.analyser); this.analyser.connect(this.context.destination); }
    if (this.context.state === 'suspended') await this.context.resume();
    await this.audio.play();
  }
  load(file: File) { this.stopShare(); this.audio.pause(); if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(file); this.audio.src = this.url; this.audio.load(); }
  update() {
    const a = this.streamAnalyser || this.analyser; if (!a || (!this.stream && this.audio.paused)) { this.levels.bass *= .94; this.levels.mid *= .94; this.levels.high *= .94; this.levels.amplitude *= .94; return this.levels; }
    a.getByteFrequencyData(this.frequency); a.getByteTimeDomainData(this.waveform);
    const band = (lo:number, hi:number) => { let sum=0, count=0; const step=this.context!.sampleRate/a.fftSize; for(let i=Math.max(1,Math.floor(lo/step));i<Math.min(this.frequency.length,Math.ceil(hi/step));i++){sum+=this.frequency[i];count++;} return count ? sum/count/255 : 0; };
    const bass=band(35,250), mid=band(250,2000), high=band(2000,10000); const raw=(bass+mid+high)/3; this.peak=Math.max(.15,raw,this.peak*.999); const norm=Math.min(2, .5/this.peak);
    // RMS measures the actual waveform level, so quiet passages contract even
    // when the frequency spectrum contains energy across many bins.
    let sumSquares = 0; for (let i=0; i<this.waveform.length; i++) { const sample=(this.waveform[i]-128)/128; sumSquares+=sample*sample; }
    const loudness=Math.min(1, Math.sqrt(sumSquares/this.waveform.length)*4);
    this.levels.bass += (Math.min(1,bass*norm)-this.levels.bass)*.12; this.levels.mid += (Math.min(1,mid*norm)-this.levels.mid)*.12; this.levels.high += (Math.min(1,high*norm)-this.levels.high)*.12; this.levels.amplitude += (loudness-this.levels.amplitude)*(loudness>this.levels.amplitude?.28:.09); return this.levels;
  }
  dispose() { this.stopShare(); this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); if(this.url) URL.revokeObjectURL(this.url); this.source?.disconnect(); this.analyser?.disconnect(); void this.context?.close(); }
}
