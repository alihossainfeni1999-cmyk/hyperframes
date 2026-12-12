import {Config} from '@remotion/cli/config';

// Static files (audio, fonts) live in ./assets  ->  staticFile('audio/mix.wav')
Config.setPublicDir('assets');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(2); // kept low for a 12 GB RAM machine
Config.setChromiumOpenGlRenderer('angle');
