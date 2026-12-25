/* Family history data for family.html.
   This file is public. Rules for anything added here:
   - Living people are named, with living: true. No birth dates, addresses or contact details for them.
   - Every fact carries a tier and, where there is one, a source id from SOURCES.
       record = a document or a headstone says so
       memory = told by the family, no document yet
       lead   = from an unsourced tree, or a match nobody has confirmed
   To add a find: add the source to SOURCES, then add a fact to the person
   (or a new person with father / mother ids so the chart picks them up). */

window.FAMILY = {
  updated: '25 December 2026',

  sources: {
    stoneYaakov: { label: 'Headstone of Yaakov Khazanovich, Puritan Cemetery, West Roxbury (Find a Grave 229968885)', url: 'https://www.findagrave.com/memorial/229968885/yakov-khazanovich' },
    jcam: { label: 'Jewish Cemetery Association of Massachusetts, burial records', url: 'https://jcam.org/search-cemetery-burial-records/?FirstName=&LastName=Khazanovich' },
    stoneZhanna: { label: 'Headstone of Zhanna Vaysbeyn, Mount Judah Cemetery, Queens (Find a Grave 242821165)', url: 'https://www.findagrave.com/memorial/242821165/zhanna-vasbeyn' },
    stoneTuba: { label: 'Headstone of Tuba Dymerskaya, Montefiore Cemetery, Queens (family photograph)' },
    graveTuba: { label: 'Montefiore Cemetery index, Tuba Dymerskaya (Find a Grave 286374206)', url: 'https://www.findagrave.com/memorial/286374206/tuba-dymerskaya' },
    stoneSheftel: { label: 'Headstone of Sheftal Benyukhis, Montefiore Cemetery, Queens (family photograph; Find a Grave 158061500)', url: 'https://www.findagrave.com/memorial/158061500/sheftel-benyukhis' },
    ssTuba: { label: 'U.S. Social Security application and death index, Tuba A. Dymerskaya (FamilySearch)', url: 'https://www.familysearch.org/ark:/61903/1:1:6KMP-167C' },
    evac: { label: 'List of residents evacuated to Magnitogorsk, 1942 (Yad Vashem item 10382302)', url: 'https://collections.yadvashem.org/en/names/10382302' },
    pot: { label: 'Page of Testimony for Borukh Vaisbein, signed in Kiev in 1989 (Yad Vashem item 1868700)', url: 'https://collections.yadvashem.org/en/names/1868700' },
    orderBorukh: { label: 'Soviet army order striking Borukh Vaisbein from the rolls, TsAMO f. 33, op. 563783, d. 4 (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/memorial-chelovek_prikaz74780792/' },
    aron: { label: 'Loss report, 1331st regiment: Lt. Aron Semyonovich Khazanovich, mother Fruma Aronovna (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/memorial-chelovek_donesenie55841971/' },
    izrail: { label: 'Pvt. Izrail Semyonovich Khazanovich, born 1923 at Ptich (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/person-hero45379952/' },
    tsodik: { label: 'Pvt. Tsodik Semyonovich Khazanovich, born 1925 at Ptich (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/person-hero45379956/' },
    medal: { label: 'Award sheet, medal "For Courage", Guards Jr. Sgt. Leonid Davydievich Benyukhin, 1945 (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/podvig-chelovek_nagrazhdenie29722489/' },
    iosip: { label: 'Iosip Isheevich Levinshtein, born 1907 in Berdichev (Pamyat Naroda)', url: 'https://pamyat-naroda.ru/heroes/person-hero81506489/' },
    mendelK: { label: 'Page of Testimony for Mendel Kislik, born 1909 in Vitebsk (Yad Vashem item 1302704)', url: 'https://collections.yadvashem.org/en/names/1302704' },
    gershonK: { label: 'Page of Testimony for Gershun Kislik, born 1907 in Vitebsk (Yad Vashem item 3993104)', url: 'https://collections.yadvashem.org/en/names/3993104' },
    pyotrZ: { label: 'Page of Testimony for Pyotr Zayer, born 1922 in Rositsa (Yad Vashem item 12772104)', url: 'https://collections.yadvashem.org/en/names/12772104' },
    yahad: { label: 'Yahad-In Unum, Pohrebyshche', url: 'https://yahadmap.org/en/pohrebyshche-pogrebyshche-pogrebishche-vinnytsia-ukraine/village-1319' },
    family: { label: 'Family memory, told in December 2026' },
    tree: { label: "A relative's online family tree, which cites no records" }
  },

  people: [
    { id: 'leibel', short: 'Leibel', name: 'Arie Leib (Leibel) Khazanovich', role: 'The one asking', living: true, father: 'father', mother: 'mother', line: 'Khazanovich', summary: 'He shares his name with his great-grandfather Leib Benyukhis, whose son\'s headstone spells it Leibel. He started asking the questions on this page.' },
    { id: 'father', name: 'Mikhail (Mendel Zev Volf) Khazanovich', role: 'Father', living: true, father: 'yaakov', mother: 'roza', line: 'Khazanovich', summary: 'Leibel\'s father, son of Yaakov and Roza. Zev Volf is the same name as his grandfather Velvel (Wolf) Kislik\'s.' },
    { id: 'mother', name: 'Chava (Eva) Benyukhis', role: 'Mother', living: true, father: 'david', mother: 'zhanna', line: 'Benyukhis', summary: 'Leibel\'s mother, daughter of David and Zhanna. In 1989 she filed the Page of Testimony for her grandfather Borukh, and much of what is known about her side comes from her.' },

    { id: 'devory', name: 'Devory Bass', role: "Leibel's wife", living: true, spouse: ['leibel'] },
    { id: 'chanagenya', name: 'Chana Genya (Geni) Khazanovich', role: "Leibel's daughter", living: true, father: 'leibel', mother: 'devory' },
    { id: 'shalomneri', name: 'Shalom Neri Khazanovich', role: "Leibel's son", living: true, father: 'leibel', mother: 'devory' },
    { id: 'aharonmeir', name: 'Aharon Meir Khazanovich', role: "Leibel's brother", living: true, father: 'father', mother: 'mother' },
    { id: 'leah', name: 'Leah Baumgarten', role: "Aharon Meir's wife", living: true, spouse: ['aharonmeir'] },
    { id: 'rozajr', name: 'Roza Khazanovich', role: "Leibel's niece", living: true, father: 'aharonmeir', mother: 'leah' },
    { id: 'boruch', name: 'Boruch Avrohum Khazanovich', role: "Leibel's brother", living: true, father: 'father', mother: 'mother' },
    { id: 'dovber', name: 'Dov Ber Khazanovich', role: "Leibel's brother", living: true, father: 'father', mother: 'mother' },
    { id: 'frumasis', name: 'Fruma Khazanovich', role: "Leibel's sister", living: true, father: 'father', mother: 'mother' },
    { id: 'yehuda', name: 'Yehuda L. Aronson', role: "Fruma's husband", living: true, spouse: ['frumasis'] },
    { id: 'nochum', name: 'Nochum Aronson', role: "Leibel's nephew", living: true, father: 'yehuda', mother: 'frumasis' },
    { id: 'chanaA', name: 'Chana Aronson', role: "Leibel's niece", living: true, father: 'yehuda', mother: 'frumasis' },
    { id: 'yakovA', name: 'Yakov Eliyahu Aronson', role: "Leibel's nephew", living: true, father: 'yehuda', mother: 'frumasis' },
    { id: 'miriam', name: 'Miriam Tova Khazanovich', role: "Leibel's sister", living: true, father: 'father', mother: 'mother' },
    { id: 'tzvi', name: 'Tzvi (Gregory) Dubinsky', role: "Miriam Tova's husband", living: true, spouse: ['miriam'] },
    { id: 'rivka', name: 'Rivka Khazanovich', role: "Leibel's sister", living: true, father: 'father', mother: 'mother' },
    { id: 'shraga', name: 'Shraga Telsner', role: 'Engaged to Rivka', living: true, spouse: ['rivka'] },
    { id: 'shneuer', name: 'Shneuer Zalman Khazanovich', role: "Leibel's brother", living: true, father: 'father', mother: 'mother' },
    { id: 'chayamushka', name: 'Chaya Mushka Brenenson', role: "Shneuer Zalman's wife", living: true, spouse: ['shneuer'] },
    { id: 'yaakove', name: 'Yaakov Eliahu Khazanovich', role: "Leibel's nephew", living: true, father: 'shneuer', mother: 'chayamushka' },
    { id: 'dimitry', name: 'Dimitry (Tzadok Meir) Khazanovich', role: "Leibel's uncle", living: true, father: 'yaakov', mother: 'roza' },
    { id: 'masha', name: 'Masha V. Khazanovich', role: "Leibel's first cousin", living: true, father: 'dimitry' },
    { id: 'christopher', name: 'Christopher Lord', role: "Masha's husband", living: true, spouse: ['masha'] },
    { id: 'yasha', name: 'Yasha Lord', role: "Masha's son", living: true, father: 'christopher', mother: 'masha' },
    { id: 'leon', name: 'Leon Lord', role: "Masha's son", living: true, father: 'christopher', mother: 'masha' },

    { id: 'aharonmeirK', name: 'Aharon Meir Khazanovich', hebrew: 'אהרן מאיר', line: 'Khazanovich', tier: 'record', father: 'shimon', mother: 'fruma', role: "Yaakov's brother",
      summary: 'Brother of Yaakov, remembered on his stone as killed.',
      facts: [
        { t: 'Named on Yaakov\'s headstone with his brothers Ezra and Tzadok, marked as killed.', tier: 'record', src: ['stoneYaakov'] },
        { t: 'May be Lt. Aron Semyonovich Khazanovich, born 1922 at Ptich, missing in Crimea on 6 December 1943.', tier: 'lead', src: ['aron'] }
      ] },
    { id: 'ezraK', name: 'Ezra Khazanovich', hebrew: 'עזרא', line: 'Khazanovich', tier: 'record', father: 'shimon', mother: 'fruma', role: "Yaakov's brother",
      summary: 'Brother of Yaakov, remembered on his stone as killed.',
      facts: [
        { t: 'Named on Yaakov\'s headstone, marked as killed.', tier: 'record', src: ['stoneYaakov'] },
        { t: 'May be Pvt. Izrail Semyonovich Khazanovich, born 1923 at Ptich, missing in October 1943. Izrail for Ezra is only a guess.', tier: 'lead', src: ['izrail'] }
      ] },
    { id: 'tzadokK', name: 'Tzadok Khazanovich', hebrew: 'צדוק', line: 'Khazanovich', tier: 'record', father: 'shimon', mother: 'fruma', role: "Yaakov's brother",
      summary: 'Brother of Yaakov, remembered on his stone as killed.',
      facts: [
        { t: 'Named on Yaakov\'s headstone, marked as killed.', tier: 'record', src: ['stoneYaakov'] },
        { t: 'May be Pvt. Tsodik Semyonovich Khazanovich, born 1925 at Ptich, missing in December 1944.', tier: 'lead', src: ['tsodik'] }
      ] },
    { id: 'girshK', name: 'Girsh Khazanovich', line: 'Khazanovich', tier: 'lead', father: 'shimon', mother: 'fruma', role: "Yaakov's brother", summary: 'Named in a relative\'s tree as a brother of Yaakov. Nothing else is known yet.', facts: [{ t: 'Brother of Yaakov.', tier: 'lead', src: ['tree'] }] },
    { id: 'mishaK', name: 'Misha Khazanovich', line: 'Khazanovich', tier: 'lead', father: 'shimon', mother: 'fruma', role: "Yaakov's brother", summary: 'Named in a relative\'s tree as a brother of Yaakov. Nothing else is known yet.', facts: [{ t: 'Brother of Yaakov.', tier: 'lead', src: ['tree'] }] },
    { id: 'sergeyK', name: 'Sergey Khazanovich', line: 'Khazanovich', tier: 'lead', father: 'shimon', mother: 'fruma', role: "Yaakov's brother", summary: 'Named in a relative\'s tree as a brother of Yaakov. Nothing else is known yet.', facts: [{ t: 'Brother of Yaakov.', tier: 'lead', src: ['tree'] }] },
    { id: 'sheftel', name: 'Aleksandr (Sheftel) Benyukhis', hebrew: 'שעפטיל בן לייביל', years: '1937 to 1997', line: 'Benyukhis', tier: 'record', father: 'leib', mother: 'tuba', photo: 'stones', role: "David's brother",
      summary: 'Great-uncle. Evacuated from Kiev as a small boy. He lies in Queens beside his mother.',
      facts: [
        { t: 'Born 24 August 1937, died 24 October 1997. Buried at Montefiore Cemetery, Queens.', tier: 'record', src: ['stoneSheftel'] },
        { t: 'Listed as Aleksandr, born 1937, among the children evacuated from Kiev to Magnitogorsk.', tier: 'record', src: ['evac'] },
        { t: 'Aleksandr and Sheftel are the same man.', tier: 'memory', src: ['family'] }
      ] },
    { id: 'yehudis', name: 'Yehudis Vaisbein', line: 'Vaisbein', tier: 'memory', father: 'borukh', mother: 'reitza', role: "Zhanna's sister", summary: 'Zhanna\'s only sister. She died in Germany.', facts: [{ t: 'Daughter of Borukh and Reitza. Died in Germany.', tier: 'memory', src: ['family'] }] },
    { id: 'chananiura', name: 'Chana Niura Dymerskaya', line: 'Dymersky', tier: 'memory', father: 'avrum', mother: 'chava', photo: 'tuba', role: "Tuba's sister", summary: 'Tuba\'s younger sister. Her married name is not known.', facts: [{ t: 'Daughter of Avrum and Chava, born after 1914.', tier: 'memory', src: ['family'] }] },

    { id: 'yaakov', name: 'Yaakov Eliyahu Khazanovich', hebrew: 'יעקב אליהו בן שמעון וועלוול', years: 'about 1929 to 2018', line: 'Khazanovich', tier: 'record',
      father: 'shimon', mother: 'fruma',
      summary: 'Grandfather. A Lubavitcher chossid, buried in Boston, whose stone carries the names of three brothers who never came home.',
      facts: [
        { t: 'Died on Shabbos, Rosh Chodesh Nissan 5778, which was 17 March 2018.', tier: 'record', src: ['stoneYaakov', 'jcam'] },
        { t: 'Buried at Puritan Cemetery, Baker Street, West Roxbury, Massachusetts.', tier: 'record', src: ['stoneYaakov', 'jcam'] },
        { t: 'His stone names his father, Shimon Velvel, and remembers his brothers Aharon Meir, Ezra and Tzadok, marked as killed.', tier: 'record', src: ['stoneYaakov'] },
        { t: 'Lived in Newton, Massachusetts.', tier: 'memory', src: ['family'] },
        { t: 'Born about 1929 in the Soviet Union.', tier: 'lead', src: ['tree'] }
      ] },

    { id: 'roza', name: 'Roza (Risa) Khazanovich, born Kislik', years: 'about 1930 to 2023', line: 'Kislik', tier: 'record',
      father: 'velvel', mother: 'mira',
      summary: 'Grandmother. Born in Leningrad to a Vitebsk family, she died on the fourth night of Chanukah.',
      facts: [
        { t: 'Died 11 December 2023, the fourth night of Chanukah 5784.', tier: 'record', src: ['jcam'] },
        { t: 'Buried beside her husband at Puritan Cemetery, West Roxbury, Section O.', tier: 'record', src: ['jcam'] },
        { t: 'Her stone has not been read yet, so her Hebrew name and her father\'s are still missing.', tier: 'search' },
        { t: 'Born about 1930 in Leningrad, into the Kislik family of Vitebsk.', tier: 'lead', src: ['tree'] }
      ] },

    { id: 'david', name: 'David Benyukhis', role: 'Grandfather', living: true, father: 'leib', mother: 'tuba', line: 'Benyukhis', summary: 'Leibel\'s grandfather. As a small boy he was evacuated from Kiev to Magnitogorsk with his mother Tuba and his brother Sheftel.' },

    { id: 'zhanna', name: 'Zhanna Vaysbeyn', hebrew: 'זשאנא בת ר׳ ברוך', years: 'about 1939 to 2020', line: 'Vaisbein', tier: 'record',
      father: 'borukh', mother: 'reitza',
      summary: 'Grandmother. Born in Berdichev just before the war that took her father, she kept his surname all her life.',
      facts: [
        { t: 'Died 29 Kislev 5781, the fifth light of Chanukah, which was 15 December 2020.', tier: 'record', src: ['stoneZhanna'] },
        { t: 'Buried at Mount Judah Cemetery, Ridgewood, Queens. Her stone also remembers her father, R. Baruch ben R. Henich.', tier: 'record', src: ['stoneZhanna'] },
        { t: 'Born in Berdichev in 1939. Another index says September 1940. Neither is a birth record, so the year is open.', tier: 'memory', src: ['family'] },
        { t: 'She had one sister, Yehudis, who died in Germany.', tier: 'memory', src: ['family'] }
      ] },

    { id: 'shimon', name: 'Shimon Velvel Khazanovich', hebrew: 'שמעון וועלוול', line: 'Khazanovich', tier: 'record',
      father: 'tzodokmeir', mother: 'zishe',
      summary: 'Great-grandfather. So far he exists in one place only: carved as the father on his son\'s headstone.',
      facts: [
        { t: 'Named as the father on Yaakov\'s headstone.', tier: 'record', src: ['stoneYaakov'] },
        { t: 'May be the Semyon Khazanovich of Ptich station, Belarus, whose three sons were lost at the front between 1943 and 1944. Semyon is the usual Russian form of Shimon.', tier: 'lead', src: ['aron', 'izrail', 'tsodik'] }
      ] },

    { id: 'fruma', name: 'Fruma Khazanovich, born Kommisarchik', line: 'Kommisarchik', tier: 'memory',
      father: 'aronK',
      summary: 'Great-grandmother. The family remembers her name. A wartime report may show her waiting in Kirghizia for a son who was missing.',
      facts: [
        { t: 'Mother of Yaakov, born Kommisarchik.', tier: 'memory', src: ['family'] },
        { t: 'A 1943 loss report names "mother, Khazanovich Fruma Aronovna" in the Kirov district of the Kirghiz republic as next of kin to Lt. Aron Khazanovich, son of Semyon. Father Shimon, mother Fruma, brothers Aron and Tsodik: four points agree with the headstone, but no document yet ties them to Yaakov.', tier: 'lead', src: ['aron'] }
      ] },

    { id: 'velvel', name: 'Velvel (Wolf) Kislik', years: '1902 to 1977', line: 'Kislik', tier: 'memory',
      father: 'chaimyusef', mother: 'rishieG',
      summary: 'Great-grandfather, of Vitebsk and then Leningrad. One of many brothers and sisters, most of whom did not survive the war.',
      facts: [
        { t: 'Father of Roza.', tier: 'memory', src: ['family'] },
        { t: 'Born 1902 in Vitebsk, died 1977 in Leningrad.', tier: 'lead', src: ['tree'] },
        { t: 'Two Vitebsk brothers named Kislik, sons of Khaim, born 1907 and 1909 and killed in 1943, are remembered at Yad Vashem. They fit the family the tree describes. Nothing found yet on Velvel himself.', tier: 'record', src: ['mendelK', 'gershonK'] }
      ] },

    { id: 'mira', name: 'Mira Kislik, born Zayer', years: 'born about 1905', line: 'Zayer', tier: 'memory',
      father: 'matus', mother: 'rishieZ',
      summary: 'Great-grandmother. Zayer is a rare name, and one lead points to a village near the Latvian border.',
      facts: [
        { t: 'Mother of Roza.', tier: 'memory', src: ['family'] },
        { t: 'Born about 1905.', tier: 'lead', src: ['tree'] },
        { t: 'A Pyotr Zayer, born 1922 in Rositsa, son of Matvey and Rassya, lived in Leningrad and went missing in July 1941. He may be her much younger brother.', tier: 'lead', src: ['pyotrZ'] }
      ] },

    { id: 'leib', name: 'Leib (Leonid) Benyukhis', hebrew: 'לייביל', years: 'born 1908', line: 'Benyukhis', tier: 'record',
      father: 'dovid', mother: 'rochel',
      summary: 'Great-grandfather, of Kiev. A decorated soldier of the war. Leibel shares his name.',
      facts: [
        { t: 'Listed as Leonid, father of two boys evacuated from Kiev to Magnitogorsk by 1942. He was not with them.', tier: 'record', src: ['evac'] },
        { t: 'His son\'s headstone gives his name as Leibel.', tier: 'record', src: ['stoneSheftel'] },
        { t: 'Died in the Soviet Union.', tier: 'memory', src: ['family'] },
        { t: 'Guards Junior Sergeant, born 1908, drafted in Kiev in 1941 and awarded the medal "For Courage" in April 1945. The award sheet spells the surname Benyukhin, one letter off. The family confirmed in December 2026 that this is him.', tier: 'record', src: ['medal', 'family'] }
      ] },

    { id: 'tuba', name: 'Tuba (Tatiyana) Dymerskaya', hebrew: 'טובא בת אברהם שעפטיל וחוה', years: '1914 to 2001', line: 'Dymersky', tier: 'record',
      father: 'avrum', mother: 'chava', photo: 'tuba',
      summary: 'Great-grandmother. A Kiev bookkeeper who took her two sons to the Urals in the war, and who lies in Queens beside one of them.',
      facts: [
        { t: 'Born 15 June 1914 in Ukraine. She named her parents herself on her Social Security application: Avrum Dymersky and Chava Meyerovna.', tier: 'record', src: ['ssTuba', 'stoneTuba'] },
        { t: 'In 1942 she is head of the family on the Magnitogorsk evacuee list: Tatiyana Abramovna Demerskaya, bookkeeper, from Kiev, with two sons.', tier: 'record', src: ['evac'] },
        { t: 'Lived in Brooklyn. Died 18 January 2001, 23 Teves 5761.', tier: 'record', src: ['ssTuba', 'stoneTuba'] },
        { t: 'Buried at Montefiore Cemetery, Queens, under her maiden name. Her stone reads "Near my beloved son".', tier: 'record', src: ['stoneTuba', 'graveTuba'] },
        { t: 'She had a younger sister, Chana Niura.', tier: 'memory', src: ['family'] }
      ] },

    { id: 'borukh', name: 'Borukh (Boris) Vaisbein', hebrew: 'ר׳ ברוך ב״ר העניך', years: '1901 to 1941', line: 'Vaisbein', tier: 'record',
      father: 'genakh',
      summary: 'Great-grandfather, of Berdichev. A quartermaster officer lost in the first months of the war, when his daughter was a small child.',
      facts: [
        { t: 'Born 20 March 1901 in Berdichev, son of Genakh. Married to Raitzya.', tier: 'record', src: ['pot'] },
        { t: 'Technician-quartermaster, second rank. Mobilised in 1941 and reported missing that September.', tier: 'record', src: ['orderBorukh'] },
        { t: 'The family\'s testimony, written in 1989, says he was lost at the Berezina river in 1941.', tier: 'record', src: ['pot'] },
        { t: 'Remembered on his daughter\'s headstone in New York.', tier: 'record', src: ['stoneZhanna'] }
      ] },

    { id: 'reitza', name: 'Reitza Vaisbein, born Levinshtein', line: 'Levinshtein', tier: 'record',
      father: 'ishiye',
      summary: 'Great-grandmother. The army\'s paperwork on her missing husband is what preserved her own father\'s name.',
      facts: [
        { t: 'Named as wife on her husband\'s Page of Testimony and, as Raitsya Ishiyevna of Kiev, on the army order that listed him missing.', tier: 'record', src: ['pot', 'orderBorukh'] },
        { t: 'Born Levinshtein. Died in Kiev.', tier: 'memory', src: ['family'] },
        { t: 'Iosip Isheevich Levinshtein, born 1907 in Berdichev, an officer who survived the war, shares her rare patronymic, surname and town. He may be her brother.', tier: 'lead', src: ['iosip'] }
      ] },

    { id: 'tzodokmeir', name: 'Tzodok Meir Khazanovich', line: 'Khazanovich', tier: 'lead', summary: 'Named in a relative\'s tree as Shimon Velvel\'s father. No record yet.', facts: [{ t: 'Father of Shimon Velvel.', tier: 'lead', src: ['tree'] }] },
    { id: 'zishe', name: 'Zishe', line: 'Khazanovich', tier: 'lead', summary: 'Named in a relative\'s tree as Shimon Velvel\'s mother. No record yet.', facts: [{ t: 'Mother of Shimon Velvel.', tier: 'lead', src: ['tree'] }] },
    { id: 'aronK', name: 'Aron Kommisarchik', line: 'Kommisarchik', tier: 'lead', summary: 'Known only from a patronymic. If the Fruma Aronovna of the 1943 report is ours, her father was Aron.', facts: [{ t: 'Father of Fruma, if the 1943 report is hers.', tier: 'lead', src: ['aron'] }] },
    { id: 'chaimyusef', name: 'Chaim Yusef Kislik', years: '1874 to 1941', line: 'Kislik', tier: 'lead',
      father: 'alexander', mother: 'ryna',
      summary: 'Of Vitebsk. Two sons\' Pages of Testimony name their father Khaim, which fits.',
      facts: [
        { t: 'Father of Velvel. Born 1874, died 1941, Vitebsk.', tier: 'lead', src: ['tree'] },
        { t: 'Named as Khaim, father of Mendel and Gershun Kislik of Vitebsk.', tier: 'record', src: ['mendelK', 'gershonK'] }
      ] },
    { id: 'rishieG', name: 'Rishie Kislik, born Gutkin', years: '1874 to 1917', line: 'Gutkin', tier: 'lead', father: 'simon', mother: 'margola', summary: 'Of Vitebsk. Named in a relative\'s tree. No record yet.', facts: [{ t: 'Mother of Velvel. Born 1874, died 1917, Vitebsk.', tier: 'lead', src: ['tree'] }] },
    { id: 'matus', name: 'Matus Zayer', line: 'Zayer', tier: 'lead', summary: 'Named in a relative\'s tree as Mira\'s father. Matvey, on the Rositsa testimony, is the Russian form of the same name.', facts: [{ t: 'Father of Mira.', tier: 'lead', src: ['tree', 'pyotrZ'] }] },
    { id: 'rishieZ', name: 'Rishie Zayer', line: 'Zayer', tier: 'lead', summary: 'Named in a relative\'s tree as Mira\'s mother.', facts: [{ t: 'Mother of Mira.', tier: 'lead', src: ['tree'] }] },
    { id: 'dovid', name: 'Dovid Benyukhis', line: 'Benyukhis', tier: 'memory', summary: 'Of Pohrebyshche. The family says he and his wife were murdered in the war. No list has their names.',
      facts: [
        { t: 'Father of Leib. Lived in Pohrebyshche, Vinnytsia region. Murdered with his wife during the war.', tier: 'memory', src: ['family'] },
        { t: 'Searched for under every spelling in Yad Vashem\'s names database and not found. Nobody seems to have filed a page for them.', tier: 'search' }
      ] },
    { id: 'rochel', name: 'Rochel Benyukhis', line: 'Benyukhis', tier: 'memory', photo: 'rochel', summary: 'Of Pohrebyshche. One portrait of her survives in a family album.',
      facts: [
        { t: 'Mother of Leib. Murdered with her husband during the war.', tier: 'memory', src: ['family'] },
        { t: 'About 1,300 Jews of Pohrebyshche, mostly the old, women and children, were shot in a pine forest outside the town on 18 October 1941. No record places Dovid and Rochel there. It is the history of their town.', tier: 'record', src: ['yahad'] }
      ] },
    { id: 'avrum', name: 'Avrum (Avraham Sheftil) Dymersky', hebrew: 'אברהם שעפטיל', line: 'Dymersky', tier: 'record', summary: 'Named by his daughter on her own application, and in full on her stone. His grandson Sheftel carried his name.',
      facts: [
        { t: 'Father of Tuba.', tier: 'record', src: ['ssTuba', 'stoneTuba', 'evac'] },
        { t: 'His grandson Sheftel was born in August 1937. If the boy was named for him, as the custom goes, Avrum had died by then. That is a deduction, not a record.', tier: 'lead' }
      ] },
    { id: 'chava', name: 'Chava Dymersky', hebrew: 'חוה', line: 'Dymersky', tier: 'record', father: 'meyer', summary: 'Named by her daughter as Chava Meyerovna, so her own father was Meyer. Her maiden name is unknown.', facts: [{ t: 'Mother of Tuba.', tier: 'record', src: ['ssTuba', 'stoneTuba'] }] },
    { id: 'genakh', name: 'Genakh (Henich) Vaisbein', hebrew: 'העניך', line: 'Vaisbein', tier: 'record', summary: 'Three family sources agree on his name: his son\'s testimony page, his granddaughter\'s stone, and the patronymic the family still uses.', facts: [{ t: 'Father of Borukh. Probably of Berdichev, though no record says so.', tier: 'record', src: ['pot', 'stoneZhanna', 'orderBorukh'] }] },
    { id: 'ishiye', name: 'Ishiye Levinshtein', line: 'Levinshtein', tier: 'record', summary: 'Known only because the army wrote his daughter\'s patronymic, Ishiyevna. Probably Yeshaya.', facts: [{ t: 'Father of Reitza.', tier: 'record', src: ['orderBorukh'] }] },
    { id: 'alexander', name: 'Alexander Kislik', years: '1850 to 1927', line: 'Kislik', tier: 'lead', summary: 'Of Peskovatik, by Vitebsk. The furthest back the tree goes before it turns to guesswork.', facts: [{ t: 'Father of Chaim Yusef.', tier: 'lead', src: ['tree'] }] },
    { id: 'ryna', name: 'Ryna Nita Kislik, born Segal', line: 'Kislik', tier: 'lead', summary: 'Named in a relative\'s tree.', facts: [{ t: 'Mother of Chaim Yusef.', tier: 'lead', src: ['tree'] }] },
    { id: 'simon', name: 'Simon Gutkin', years: '1830 to 1886', line: 'Gutkin', tier: 'lead', summary: 'Of Vitebsk. Named in a relative\'s tree.', facts: [{ t: 'Father of Rishie.', tier: 'lead', src: ['tree'] }] },
    { id: 'margola', name: 'Margola Gutkin', line: 'Gutkin', tier: 'lead', summary: 'Named in a relative\'s tree.', facts: [{ t: 'Mother of Rishie.', tier: 'lead', src: ['tree'] }] },
    { id: 'meyer', name: 'Meyer', line: 'Dymersky', tier: 'record', summary: 'Known only from his daughter\'s patronymic, Meyerovna.', facts: [{ t: 'Father of Chava.', tier: 'record', src: ['ssTuba'] }] }
  ],

  today: [
    { title: 'Leibel and Devory', lines: ['Arie Leib (Leibel) Khazanovich and Devory, born Bass', 'Children: Chana Genya (Geni) and Shalom Neri'] },
    { title: 'His brothers and sisters', lines: [
      'Aharon Meir, married to Leah, born Baumgarten. Daughter: Roza',
      'Boruch Avrohum',
      'Dov Ber',
      'Fruma, married to Yehuda L. Aronson. Children: Nochum, Chana and Yakov Eliyahu',
      'Miriam Tova, married to Tzvi (Gregory) Dubinsky',
      'Rivka, engaged to Shraga Telsner',
      'Shneuer Zalman, married to Chaya Mushka, born Brenenson. Son: Yaakov Eliahu'
    ] },
    { title: 'His father\'s brother', lines: ['Dimitry (Tzadok Meir) Khazanovich', 'Daughter: Masha, married to Christopher Lord. Sons: Yasha and Leon'] },
    { title: 'Names that repeat', lines: [
      'Aharon Meir and Tzadok Meir: two of the brothers remembered on Yaakov\'s stone were Aharon Meir and Tzadok.',
      'Fruma, Roza and Yaakov Eliyahu appear again among the grandchildren and great-grandchildren.',
      'Leib and Boruch, the two great-grandfathers on the mother\'s side, appear again too.'
    ] }
  ],

  artifacts: [
    { id: 'tuba-sisters', photo: 'tuba', kind: 'Photograph', date: 'Before the war', title: 'Tuba and Chana Niura',
      desc: 'A studio portrait of two sisters in pearls, heads together. The family says Tuba is on the right and her younger sister Chana Niura is beside her. The print is cracked and has lost its corners.',
      prov: 'Family album · photographed from the original print', people: ['tuba', 'chananiura'],
      targets: [{ label: 'Tuba, on the right', x: 0.56, y: 0.29, w: 0.36, h: 0.34 }, { label: 'Chana Niura', x: 0.38, y: 0.07, w: 0.36, h: 0.32 }, { label: 'The pearls', x: 0.38, y: 0.38, w: 0.50, h: 0.42 }] },
    { id: 'rochel-portrait', photo: 'rochel', kind: 'Photograph', date: 'Before 1941', title: 'Rochel of Pohrebyshche',
      desc: 'The one photograph of Rochel Benyukhis that the family has. She wears a headscarf. Nothing is written on the print that we know of.',
      prov: 'Family album · photographed from the original print', people: ['rochel'], targets: [] },
    { id: 'montefiore-stones', photo: 'stones', kind: 'Headstones', date: '1997 and 2001', title: 'Mother and son at Montefiore',
      desc: 'Two granite stones side by side at Montefiore Cemetery in Queens. Sheftal Benyukhis died in 1997. His mother Tuba was buried next to him in 2001 under her maiden name, and her stone says why.',
      prov: 'Montefiore Cemetery, Queens, New York · family photograph', people: ['sheftel', 'tuba'],
      targets: [{ label: "Sheftel's Hebrew name", x: 0.07, y: 0.44, w: 0.27, h: 0.12 }, { label: 'Sheftal Benyukhis, 1937 to 1997', x: 0.06, y: 0.54, w: 0.30, h: 0.18 },
        { label: "Tuba's Hebrew inscription", x: 0.50, y: 0.29, w: 0.37, h: 0.25 }, { label: 'Tuba Dymerskaya, 1914 to 2001', x: 0.56, y: 0.53, w: 0.36, h: 0.22 }, { label: 'Near my beloved son', x: 0.62, y: 0.73, w: 0.32, h: 0.14 }],
      textNote: 'Read from the photograph. The English lines are clear. Only the Hebrew name on Tuba\'s stone is given here, as the family has read it; the rest of the Hebrew has not been transcribed yet.',
      text: ['Left stone: Sheftal Benyukhis. Aug. 24, 1937. Oct. 24, 1997. A Russian verse follows below the dates.', 'Right stone: Mama. Tuba Dymerskaya. Jun. 15, 1914. Jan. 18, 2001.', 'Hebrew name on the right stone: טובא בת אברהם שעפטיל וחוה', 'At the foot of the right stone: Near my beloved son.'] }
  ],
  photos: {
    tuba: { src: 'assets/family/tuba-and-chana-niura.jpg', alt: 'Old studio photograph of two young women in pearls, heads together', caption: 'Tuba, on the right, with her younger sister Chana Niura. From the family album.' },
    rochel: { src: 'assets/family/rochel.jpg', alt: 'Worn album portrait of an older woman in a headscarf', caption: 'Rochel Benyukhis of Pohrebyshche. From the family album.' },
    stones: { src: 'assets/family/sheftel-and-tuba-stones.jpg', alt: 'Two granite headstones side by side, with Hebrew and English inscriptions', caption: 'Sheftal Benyukhis and his mother Tuba, Montefiore Cemetery, Queens.' }
  },

  stories: [
    { id: 'brothers', year: 1943, when: '1943–1944', people: ['aharonmeirK','ezraK','tzadokK','yaakov','shimon','fruma'], kicker: 'Khazanovich', title: 'Three brothers on one stone', person: 'yaakov',
      body: [
        'Yaakov Khazanovich\'s headstone in Boston does something unusual. Under his own name it adds a line for three others: his brothers Aharon Meir, Ezra and Tzadok, with the letters that mark people who were killed.',
        'Soviet army files hold three brothers named Khazanovich, sons of Semyon, all born at Ptich station in Belarus: Aron in 1922, Izrail in 1923, Tsodik in 1925. All three went missing between 1943 and 1944. Aron\'s report names his mother as Fruma. Yaakov\'s mother was Fruma.',
        'Is that the family? Shimon and Semyon are the same name, and so are Aron and Aharon, Tsodik and Tzadok. Izrail for Ezra is a stretch. Until a document names Yaakov alongside them, it stays a proposal.'
      ], tier: 'lead', src: ['stoneYaakov', 'aron', 'izrail', 'tsodik'] },
    { id: 'tuba', year: 1942, when: '1942', people: ['tuba','sheftel','david','leib'], kicker: 'Dymersky', title: 'The bookkeeper who was head of the family', person: 'tuba', photo: 'tuba',
      body: [
        'In 1942 a clerk in Magnitogorsk, in the Urals, wrote down the evacuees from Kiev. Entry 9997 is Tatiyana Abramovna Demerskaya, born 1914, bookkeeper, head of family, with two small sons. Her husband Leonid is named only as the boys\' father. He was somewhere else.',
        'Fifty-five years later, in Brooklyn, she filled in a Social Security form and wrote her parents\' names: Avrum Dymersky and Chava Meyerovna. That one line is the best evidence there is for either of them.',
        'She is buried in Queens as Tuba Dymerskaya, next to her son Sheftel, who died four years before her. Her stone says "Near my beloved son".'
      ], tier: 'record', src: ['evac', 'ssTuba', 'stoneTuba'] },
    { id: 'borukh', year: 1941, when: '1941', people: ['borukh','reitza','zhanna','mother'], kicker: 'Vaisbein', title: 'Lost at the Berezina', person: 'borukh',
      body: [
        'Borukh Vaisbein was forty when the war began, a Berdichev man with a wife and a young family. He was mobilised as a quartermaster officer in 1941 and by September the army had him down as missing.',
        'In 1989 his granddaughter Chava filled in a Page of Testimony in Kiev. Under the circumstances of death she wrote: the Berezina river, 1941, Soviet Army. The online index misplaced that to Bessarabia. The handwriting is clear.',
        'The army order has one more line: his wife, Raitsya Ishiyevna. Without it nobody would know her father\'s name.'
      ], tier: 'record', src: ['pot', 'orderBorukh', 'stoneZhanna'] },
    { id: 'rochel', year: 1941.5, when: '1941', people: ['rochel','dovid','leib'], kicker: 'Benyukhis', title: 'Rochel of Pohrebyshche', person: 'rochel', photo: 'rochel',
      body: [
        'What the family knows of Dovid and Rochel Benyukhis fits in a sentence: they lived in Pohrebyshche, and they were murdered in the war. There is one photograph of her.',
        'Their names are in no list we have found. Every spelling of the surname has been tried against Yad Vashem\'s database, and every David and Rachel recorded for the town has been read. Nobody filed a page for them. That is a gap this family could still fill.'
      ], tier: 'memory', src: ['family', 'yahad'] },
    { id: 'leib', year: 1945, when: '1945', people: ['leib','tuba','david'], kicker: 'Benyukhis', title: 'One letter away from a medal', person: 'leib',
      body: [
        'Why was Leib not with his wife and sons in Magnitogorsk? An award sheet from April 1945 answers it. Guards Junior Sergeant Leonid Davydievich Benyukhin, born 1908, Jewish, drafted in Kiev in 1941, company clerk in a mechanized brigade, is commended for holding the line in March 1945 and for fighting his way out of an ambush while carrying staff papers. He received the medal "For Courage".',
        'Leonid, son of David, from Kiev, at the front since 1941. The clerk ended the surname in n where ours ends in s. Asked whether his father was born around 1908 and decorated, the family answered in one word: yes.'
      ], tier: 'record', src: ['medal', 'evac', 'family'] }
  ],

  places: [
    { id: 'vitebsk', people: ['velvel','chaimyusef','rishieG','simon','margola','alexander','ryna'], name: 'Vitebsk', lat: 55.19, lon: 30.2, who: 'Kislik, Gutkin', tier: 'record', dx: 10, dy: -8 },
    { id: 'leningrad', people: ['roza','velvel','mira'], name: 'Leningrad', lat: 59.94, lon: 30.31, who: 'Kislik, Zayer, Khazanovich', tier: 'lead', dx: 10, dy: 4 },
    { id: 'rositsa', people: ['matus','rishieZ','mira'], name: 'Rositsa', lat: 55.92, lon: 27.77, who: 'Zayer, a lead', tier: 'lead', dx: -10, dy: -8, anchor: 'end' },
    { id: 'ptich', people: ['shimon','fruma','aharonmeirK','ezraK','tzadokK'], name: 'Ptich', lat: 52.13, lon: 28.82, who: 'Khazanovich, proposed', tier: 'lead', dx: -10, dy: 4, anchor: 'end' },
    { id: 'berezina', people: ['borukh'], name: 'Berezina river', lat: 53.15, lon: 29.23, who: 'Borukh, 1941', tier: 'record', dx: 10, dy: 4 },
    { id: 'kiev', people: ['leib','tuba','sheftel','reitza','avrum','chava'], name: 'Kiev', lat: 50.45, lon: 30.52, who: 'Benyukhis, Dymersky, Vaisbein', tier: 'record', dx: 10, dy: 4 },
    { id: 'berdichev', people: ['borukh','reitza','zhanna','genakh','ishiye'], name: 'Berdichev', lat: 49.9, lon: 28.6, who: 'Vaisbein, Levinshtein', tier: 'record', dx: -10, dy: 4, anchor: 'end' },
    { id: 'pohreb', people: ['dovid','rochel'], name: 'Pohrebyshche', lat: 49.48, lon: 29.27, who: 'Benyukhis', tier: 'memory', dx: 8, dy: 16 },
    { id: 'magnitogorsk', people: ['tuba','sheftel'], name: 'Magnitogorsk', lat: 53.41, lon: 59.05, who: 'Tuba and her sons, 1942', tier: 'record', dx: 0, dy: -12, anchor: 'middle' },
    { id: 'kirov', people: ['fruma'], name: 'Kirov district, Kirghizia', lat: 42.62, lon: 71.58, who: 'Fruma, 1943, proposed', tier: 'lead', dx: -12, dy: -16, anchor: 'end' }
  ],
  journeys: [
    { from: 'kiev', to: 'magnitogorsk', tier: 'record', label: 'Evacuation, 1941 to 1942' },
    { from: 'ptich', to: 'kirov', tier: 'lead', label: 'Evacuation, proposed' },
    { from: 'vitebsk', to: 'leningrad', tier: 'lead', label: 'To Leningrad by 1930' }
  ],
  america: [
    { id: 'boston', people: ['yaakov','roza'], name: 'West Roxbury, Boston', lat: 42.28, lon: -71.16, who: 'Yaakov and Roza are buried here', tier: 'record' },
    { id: 'brooklyn', people: ['tuba'], name: 'Brooklyn', lat: 40.63, lon: -73.95, who: 'Tuba lived here', tier: 'record' },
    { id: 'queens', people: ['tuba','sheftel','zhanna'], name: 'Queens', lat: 40.70, lon: -73.80, who: 'Tuba, Sheftel and Zhanna are buried here', tier: 'record' }
  ],
  bookTitle: 'The Khazanovich Family',

  questions: [
    'Does any paper name Yaakov together with Aron, Izrail and Tsodik Khazanovich of Ptich?',
    'What does Roza\'s headstone say? Her Hebrew name and her father\'s are on it.',
    'Where and when did Leib Benyukhis die?',
    'Who can file Pages of Testimony for Dovid and Rochel Benyukhis of Pohrebyshche?',
    'Was Iosip Levinshtein of Berdichev, born 1907, Reitza\'s brother?',
    'Was Zhanna born in 1939 or in September 1940?',
    'Where was the Zayer family from? Rositsa is one lead.'
  ]
};
