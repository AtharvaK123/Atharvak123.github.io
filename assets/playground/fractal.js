// Keep the original 300-iteration pixel loop off the UI thread.
import {startJulia, renderJulia} from './games.js';
self.portfolioDisplay = {
  image(rgb, width, height) {
    const pixels = new Uint8ClampedArray(rgb.length*4);
    for(let i=0; i<rgb.length; ++i) {
      pixels[4*i]   = (rgb[i]>>16)&255;
      pixels[4*i+1] = (rgb[i]>>8)&255;
      pixels[4*i+2] = rgb[i]&255;
      pixels[4*i+3] = 255;
    }
    self.postMessage({pixels,width,height},[pixels.buffer]);
  }
};
startJulia(768,512);
self.onmessage = event => renderJulia(...event.data);
