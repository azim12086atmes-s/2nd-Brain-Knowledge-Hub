import '@testing-library/jest-dom';

// Mock MediaRecorder API
class MockMediaRecorder {
  static isTypeSupported = jest.fn((mimeType: string) => {
    const supportedTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4',
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
    ];
    return supportedTypes.includes(mimeType);
  });

  state: 'inactive' | 'recording' | 'paused' = 'inactive';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  
  private _mimeType: string;
  private _chunks: Blob[] = [];

  constructor(stream: MediaStream, options?: { mimeType?: string }) {
    this._mimeType = options?.mimeType || 'video/webm';
  }

  start(timeslice?: number) {
    this.state = 'recording';
  }

  stop() {
    this.state = 'inactive';
    // Simulate data available
    const blob = new Blob(this._chunks, { type: this._mimeType });
    this.ondataavailable?.({ data: blob });
    this.onstop?.();
  }

  pause() {
    this.state = 'paused';
  }

  resume() {
    this.state = 'recording';
  }

  // Test helper to simulate recording data
  _simulateData(data: Blob) {
    this._chunks.push(data);
    this.ondataavailable?.({ data });
  }
}

// Mock navigator.mediaDevices
const mockGetUserMedia = jest.fn();
const mockEnumerateDevices = jest.fn();

Object.defineProperty(global.navigator, 'mediaDevices', {
  value: {
    getUserMedia: mockGetUserMedia,
    enumerateDevices: mockEnumerateDevices,
    getDisplayMedia: jest.fn(),
  },
  writable: true,
});

// Mock MediaRecorder
(global as any).MediaRecorder = MockMediaRecorder;

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock FileReader
class MockFileReader {
  result: string | ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  
  readAsDataURL(blob: Blob) {
    setTimeout(() => {
      this.result = 'data:video/webm;base64,mockBase64Data';
      this.onloadend?.();
    }, 0);
  }

  readAsArrayBuffer(blob: Blob) {
    setTimeout(() => {
      this.result = new ArrayBuffer(0);
      this.onloadend?.();
    }, 0);
  }
}

(global as any).FileReader = MockFileReader;

// Mock HTMLMediaElement
Object.defineProperty(HTMLMediaElement.prototype, 'duration', {
  get() {
    return 10;
  },
  configurable: true,
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});
