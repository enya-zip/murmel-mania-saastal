# Murmeli auf grosser Tour

Original soundtrack for Murmel Mania: 96 bars at 120 BPM, exactly 3:12.
Twelve arranged sections use flute, bassoon, pizzicato strings, celesta,
accordion, acoustic bass, strings, horn and light percussion.

The score and renderer are in compose.py. It uses Python with the system
FluidSynth library and the installed TimGM6mb sound bank. Two complete cycles
are rendered; the second preserves the reverb across the loop boundary.
The MP3 master is normalized to -18 LUFS with a -3 dBTP ceiling.

The browser decodes the complete composition once and loops the audio buffer
at precisely 192 seconds. Starting another round does not restart the track.
The music switch preserves playback position. Audio starts after a player tap.

Sound bank attribution and licence notices are included in soundbank-notice.txt
and GPL-2.txt. The sound bank itself is not redistributed in this repository.
