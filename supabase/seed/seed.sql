-- SONORA seed data: core course, 12 modules, 8 published lessons, textbook and quizzes.
-- Deterministic IDs match src/lib/content/ids.ts for offline-first cloud sync.

INSERT INTO public.courses (id, slug, title_en, title_si, title_ta, description_en, level, access_level)
VALUES ('30b07648-91b2-539c-b4d2-fc4a5e537b78', 'sonora-core',
  'SONORA Core Curriculum', 'SONORA මූලික විෂය නිර්දේශය', 'SONORA அடிப்படைப் பாடத்திட்டம்',
  'Complete textbook-based journey from music fundamentals to professional studio engineering.', 1, 'public')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.course_modules (id, course_id, level, slug, title_en, sort_order) VALUES
('9d4e7d62-a15b-5d5d-b61d-820414c285cc','30b07648-91b2-539c-b4d2-fc4a5e537b78',1,'music-fundamentals','Music Fundamentals',1),
('824214dc-cb94-5d70-b1a8-9cdb3f1b204f','30b07648-91b2-539c-b4d2-fc4a5e537b78',2,'music-theory','Music Theory',2),
('da10263d-7f9c-5544-93fc-efd491e6f682','30b07648-91b2-539c-b4d2-fc4a5e537b78',3,'rhythm-composition','Rhythm & Composition',3),
('ab01841c-7501-55fc-a540-4fdbf6860c7a','30b07648-91b2-539c-b4d2-fc4a5e537b78',4,'sound-acoustics','Sound & Acoustics',4),
('f5579758-3ce4-58e8-8118-5b6751cce09d','30b07648-91b2-539c-b4d2-fc4a5e537b78',5,'digital-audio-engineering','Digital Audio Engineering',5),
('3da682ed-608f-5e35-af5e-b7df12629e99','30b07648-91b2-539c-b4d2-fc4a5e537b78',6,'recording-engineering','Recording Engineering',6),
('95f6b266-9075-54d9-938c-2a25baadbc84','30b07648-91b2-539c-b4d2-fc4a5e537b78',7,'midi-music-production','MIDI & Music Production',7),
('111da8fe-793b-53a6-b012-11aff99ac294','30b07648-91b2-539c-b4d2-fc4a5e537b78',8,'synthesizers-sound-design','Synthesizers & Sound Design',8),
('a4ebd1b8-f7e0-5d0d-ad53-92c90f69a201','30b07648-91b2-539c-b4d2-fc4a5e537b78',9,'mixing-engineering','Mixing Engineering',9),
('18fa063a-5f68-5ed5-af90-d74651d03670','30b07648-91b2-539c-b4d2-fc4a5e537b78',10,'mastering-engineering','Mastering Engineering',10),
('ee5208db-a10b-5fa6-a9d9-1418dd834f94','30b07648-91b2-539c-b4d2-fc4a5e537b78',11,'advanced-dsp','Advanced DSP',11),
('16be3124-802f-5786-9ad8-4625e65b7bfd','30b07648-91b2-539c-b4d2-fc4a5e537b78',12,'professional-studio-engineering','Professional Studio Engineering',12)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.lessons (id, module_id, slug, title_en, title_si, title_ta, duration_minutes, sort_order) VALUES
('76c2d4fb-7105-5380-b1b7-89134007d926','9d4e7d62-a15b-5d5d-b61d-820414c285cc','pitch-frequency-octaves','Pitch, Frequency and the Octave','ස්වරූපය, සංඛ්‍යාතය සහ ඔක්ටේවය','சுருதி, அதிர்வெண் மற்றும் ஆக்டேவ்',18,1),
('1be578e0-4e0a-5fb6-bba8-32010021d6ce','9d4e7d62-a15b-5d5d-b61d-820414c285cc','notation-rhythm-basics','Musical Notation, Clefs and Basic Rhythm','සංගීත ලිපිය, Clef සහ මූලික රිද්මය','இசை எழுத்து, Clef மற்றும் அடிப்படை தாளம்',16,2),
('26fe2ff0-7091-5538-8132-bb8dc69e032c','824214dc-cb94-5d70-b1a8-9cdb3f1b204f','scales-modes-harmony','Scales, Modes and Diatonic Harmony','Scales, Modes සහ Diatonic සුසංයෝගය','Scales, Modes மற்றும் Diatonic நாதம்',22,1),
('4dac6837-0a05-584b-87db-8c9f889d7907','ab01841c-7501-55fc-a540-4fdbf6860c7a','sound-waves-decibels','Sound Waves, Amplitude and the Decibel Scale','ශබ්ද තරංග, විස්තාරය සහ ඩෙසිබල් පරිමාණය','ஒலி அலைகள், வீச்சு மற்றும் டெசிபெல் அளவுகோல்',20,1),
('2db6430e-780c-579b-99c0-f3ada00de520','f5579758-3ce4-58e8-8118-5b6751cce09d','sampling-nyquist-bit-depth','Sampling, Nyquist–Shannon and Quantization','Sampling, Nyquist–Shannon සහ Quantization','Sampling, Nyquist–Shannon மற்றும் Quantization',21,1),
('ee2130b5-3409-56b1-b8e4-e45ac1cdb5a9','a4ebd1b8-f7e0-5d0d-ad53-92c90f69a201','eq-fundamentals','Equalization and Parametric Filters','Equalization සහ Parametric ෆිල්ටර්','Equalization மற்றும் Parametric வடிகட்டிகள்',24,1),
('d0ed9296-1b5a-510a-9538-de0b6e9d1c95','a4ebd1b8-f7e0-5d0d-ad53-92c90f69a201','compression-dynamics','Compression and Dynamics Control','Compression සහ Dynamics පාලනය','Compression மற்றும் Dynamics கட்டுப்பாடு',23,2),
('2a9ed69b-16b2-5427-89c2-a50c0b07cd09','18fa063a-5f68-5ed5-af90-d74651d03670','lufs-true-peak-mastering','Loudness, LUFS, True Peak and Delivery','Loudness, LUFS, True Peak සහ බෙදාහැරීම','Loudness, LUFS, True Peak மற்றும் விநியோகம்',19,1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.textbooks (id, slug, title_en, title_si, title_ta, level)
VALUES ('a391b367-779d-5430-a54c-034aed4f513c','sonora-core-textbook',
  'The SONORA Music & Audio Engineering Textbook', 'SONORA සංගීත හා ශ්‍රව්‍ය ඉංජිනේරු පාඨ පොත',
  'SONORA இசை மற்றும் ஆடியோ பொறியியல் பாடப்புத்தகம்', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.textbook_chapters (id, textbook_id, lesson_id, slug, language, chapter_number, title, status, reference_list)
VALUES ('7f64e7f5-4a3e-5c8b-9f01-0c9d2c1e8a11','a391b367-779d-5430-a54c-034aed4f513c',
  '76c2d4fb-7105-5380-b1b7-89134007d926','pitch-frequency-octaves','en',1,
  'Pitch, Frequency and the Octave','published',
  '["ANSI/ASA S3.1-1999", "Moore (2013) An Introduction to the Psychology of Hearing"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.achievements (code, title_en, title_si, title_ta, description, icon, criteria) VALUES
('first-chapter','First Chapter Complete','පළමු පරිච්ඡේදය සම්පූර්ණයි','முதல் அத்தியாயம் நிறைவு','Completed your first SONORA textbook chapter','book','{"chapters_completed":1}'),
('ear-training-initiate','Ear Training Initiate','කන් පුහුණුව ආරම්භය','செவிப் பயிற்சி தொடக்கம்','Completed an interval or frequency recognition exercise','headphones','{"ear_training":1}'),
('lab-experimenter','Lab Experimenter','රසායනාගාර පරීක්ෂක','ஆய்வகச் சோதனையாளர்','Ran an EQ or compressor experiment in the Audio Lab','sliders','{"lab_sessions":1}')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.platform_settings (key, value, description) VALUES
('brand_name','"SONORA"'::jsonb,'Configurable brand name pending trademark clearance'),
('languages','["en","si","ta"]'::jsonb,'Supported interface languages'),
('site_url','"https://sonoramusicstudio.github.io"'::jsonb,'Published web application URL')
ON CONFLICT (key) DO NOTHING;
UPDATE public.lessons SET summary_en='Pitch is the ear’s percept of frequency. An octave corresponds to a 2:1 frequency ratio and 12 equal semitones in equal temperament, each with ratio 2^(1/12). The formula f = 440 × 2^((n−69)/12) connects MIDI note numbers to real frequencies and underpins tuning, transposition and spectral analysis throughout this academy.', updated_at=now() WHERE id='76c2d4fb-7105-5380-b1b7-89134007d926';
UPDATE public.lessons SET summary_en='Staff notation encodes pitch and time. Clefs anchor pitch to lines, note values and dots encode relative duration, and the time signature plus BPM convert symbols into exact seconds. These fundamentals make DAW grid editing, quantization and delay syncing logical and repeatable.', updated_at=now() WHERE id='1be578e0-4e0a-5fb6-bba8-32010021d6ce';
UPDATE public.lessons SET summary_en='Scales provide pitch sets; modes reinterpret the same set around a new tonic; diatonic triads assign harmonic roles. Mastering the W-W-H-W-W-W-H template, the seven Roman-numeral functions and basic voice leading gives you a reliable framework for analysis, composition and arrangement.', updated_at=now() WHERE id='26fe2ff0-7091-5538-8132-bb8dc69e032c';
UPDATE public.lessons SET summary_en='Sound waves are characterized by frequency, wavelength, amplitude and phase. Harmonic content defines timbre; decibels compress huge amplitude ratios into manageable numbers. Mastering λ = c/f, 20 log₁₀ ratios, and the difference between peak and RMS prepares you for every metering and EQ decision that follows.', updated_at=now() WHERE id='4dac6837-0a05-584b-87db-8c9f889d7907';
UPDATE public.lessons SET summary_en='Digital audio discretizes time at fs and amplitude at 2ᴺ levels. Frequencies above fs/2 alias, so anti-aliasing filters and oversampling are essential; bit depth governs dynamic range and headroom, while dither manages the transition to lower word lengths. Floating-point DAW engines protect internal headroom but do not remove the final 0 dBFS ceiling.', updated_at=now() WHERE id='2db6430e-780c-579b-99c0-f3ada00de520';
UPDATE public.lessons SET summary_en='Parametric EQ shapes tone through frequency, gain, Q and filter type. High-pass and low-pass filters control spectral boundaries; shelves tilt broad regions; peaking bands address specific harmonics or resonances. Subtractive cleanup first, gentle additive shaping second, and always level-match your comparisons.', updated_at=now() WHERE id='ee2130b5-3409-56b1-b8e4-e45ac1cdb5a9';
UPDATE public.lessons SET summary_en='Compression maps input level above threshold to a reduced slope set by the ratio, with attack and release governing how gain moves in time. Soft knees smooth the onset, makeup gain restores level, and expanders/gates handle the opposite dynamic range. Judge settings by gain reduction (typically 2–6 dB on instruments) and level-matched listening.', updated_at=now() WHERE id='d0ed9296-1b5a-510a-9538-de0b6e9d1c95';
UPDATE public.lessons SET summary_en='Modern mastering balances tonal and dynamic integrity against measurable standards. LUFS describes perceived loudness; true peak accounts for inter-sample peaks; a ceiling around −1 dBTP and a genre-appropriate integrated loudness (often near −14 LUFS for streaming) preserve headroom and translation. SONORA’s Analysis Lab provides educational approximations — validate final masters with calibrated metering.', updated_at=now() WHERE id='2a9ed69b-16b2-5427-89c2-a50c0b07cd09';