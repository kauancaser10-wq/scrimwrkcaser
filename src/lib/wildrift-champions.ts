import { PICK_LANES } from "./scrims";

export type PickLane = (typeof PICK_LANES)[number];
export interface WildRiftChampion { name: string; image: string; lanes: PickLane[]; }

// Fixed catalog verified against Riot’s Wild Rift champion page. Lane suggestions: WildRift-Merged-Champion-Data.
export const WILD_RIFT_CHAMPIONS: WildRiftChampion[] = [
  {
    "name": "Aatrox",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/dbb1d55dfccc9e9ddb8fa1a7915e3a544332958f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Ahri",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/3a7ecf6f50c441a1bfe93f2a835b070c6c0ac639-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Akali",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/80443e3cfae7d2425d05d6e9fec5debf0c8a4f08-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top"
    ]
  },
  {
    "name": "Akshan",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/aec46f6adf185797577a47809893ad6e6089a24e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Alistar",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c886fb547e17fef8514bd27c97411d382fa02655-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Ambessa",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/141dbd483d6e489961620962386a034417879430-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Amumu",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/25044199d797ae84edbf5809966fd33b5a9df8d9-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Annie",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/761e0840a97e1dbbf620579dce12b8ad3aef85fd-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Ashe",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/418813f2226d924771dd24aadaebe0624f39e5fb-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Aurelion Sol",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/d1ccccc13d3ac4b911e9879c3dedc088c4729210-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Aurora",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/d15f85326d86dc268de2ffc2f0a0f4ecd7ba37ba-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Bard",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/e72bcd4a5b671afa7c07c60d25757c5397b7ad44-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Blitzcrank",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/53aa63cbf9950ad1c45c73c372dc085f5e4167d7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Brand",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/bb7ad76655cc1190dd0dd9a457486f7360e533a3-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte"
    ]
  },
  {
    "name": "Braum",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/2a483e1895f43d972a483694cf654d334d05e82f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Caitlyn",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e4d985575acb029e19d8a4f02d0f2fe777b13154-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Camille",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/18946b90e4865c3581fa2f0fd54c8d664828f875-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Cho'Gath",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/d532b61341e7297740f08996d458d589d5ab4c91-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Corki",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/faf41847d99731c5853a08f417bbb9fd87edc4ce-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC",
      "Mid"
    ]
  },
  {
    "name": "Darius",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/64d4b577a35cf68bbd13841bb603de28fe14473b-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Diana",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/925b9cb2ee9c84e26cc4aa55287ca03cb3175c28-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Dr. Mundo",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/65dd94a5af9279fdd97563d5a0cf86f332fe2afb-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Draven",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/0b1f50021fca8e0960f226067d3433d533e72a38-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Ekko",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/d4c506aac1c10418d3f40334ebb0bf747fd150f1-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Evelynn",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/52a3a7705f18a74c1ae56f6224e9742705e5404e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Ezreal",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/d5193795e3f4c81acb122de52c25243e2ab2f76e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Fiddlesticks",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/106cd3a8f9da82ca3533b908d68bf3f303373c14-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Fiora",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/2dafcddd5b1dfdf4e127464abf3f84b690bac5ec-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Fizz",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/9127f3d8365daf1b686d540feee14606304db886-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Galio",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/3ce641181c33067ab130026356bb66b9c72a7de7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte"
    ]
  },
  {
    "name": "Garen",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e22e0b14ddfdf70087c47f795ebabfc180055bc7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Gnar",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/2b74cce5203bed8c192ff5c017b01a5231497430-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Gragas",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/91eb41547dbcb8e4765559984b8765d8b93cf9c5-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Graves",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/1a9925c47327dd6899c2a180335ca28abb52431e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Gwen",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/791a08cd7a00bd8875c9aee470289697d55792a6-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Hecarim",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/33f7d1c081f03ea787f203f15e0819ba0ef2db3a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Heimerdinger",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/05d7e6408668133c58b09564f97f40b9af70ec8c-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Hwei",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/95ec8d04793e6ae018566656751b74dcc2e71e4f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte"
    ]
  },
  {
    "name": "Irelia",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c80c9488be046cd2a0bde8e4791aaf0bc6d2996e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top"
    ]
  },
  {
    "name": "Janna",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/81c7653646f1a6a039675c0765cf541fdf7d5d48-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Jarvan IV",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/486df69cef429e122f31d04852a607e622de1184-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Jax",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/fd521c42d56ebd2d3a043e01040fca2fb91cc5b0-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Jayce",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/12b847ec19834e8653a7e297618b2ed41047708c-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Jhin",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c51637d437c6309d4d0f1e7ecfa4052bf33095f4-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Jinx",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/2ba338ed3f34e991bb7c678170c27fc42c25b2a0-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Ksante",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/3a7df03714afd695c4558b8aba7986ec797c6efd-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Kaisa",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/df1ed639ce9c00d8231f73d22da704227204cf4d-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Kalista",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/3b9790d6e8580e611e6531f431d3dc321abf0ccc-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Karma",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e3926a6c4a4f6d5bb224005ef6cbc3a29d5fd952-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Mid"
    ]
  },
  {
    "name": "Kassadin",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/92644f2ada40c4b6a699d621bab44d7f0cd157af-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Katarina",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/ef0534c53287ade5eb971270788d0928a704cdc5-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Kayle",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/62d46f0ab099e7f96521a905db1283fa626dc99a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Kayn",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/711546f158fc71185f8a6dc701c0dbe3aa9d866e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Kennen",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/a60e3051d8b0a87287a149fefd565794c3604441-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Kha'Zix",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/23399fc627a7f13e21d57cc7e618c859e1203980-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Kindred",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/61da72c43e45e119868f3616293c0ea4c950e44d-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Kog'Maw",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/4b94917c3fd10e913256106dcb536aae8f3922e7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Lee Sin",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c9f11b9fbdeec59ed58ead8fb232f41bb17d9ac3-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Leona",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/8a1915cfa8e5454697c0a5914f15cc71830fbf4f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Lillia",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/2c2411d61886497c29b3874d81ddd1a844a35d79-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Lissandra",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/345aaf7c4860326ca2df1d76e1d66337cb4de472-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Lucian",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/ffac1a7d5718cf25d9f57d2cdc099be1951d606a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Lulu",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/037e014fe9e10822a0cc156561bae2b31a3803a1-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Lux",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e22157610b3f8a197cbc45d28d1a0d0ff7cb7378-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Mid"
    ]
  },
  {
    "name": "Malphite",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/4ccb2b985e326ea4d8793f8647797f97739fe22b-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Top"
    ]
  },
  {
    "name": "Maokai",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/1163376dc1c8bfe91f5b3658b0837e6487a34a0a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top",
      "Suporte"
    ]
  },
  {
    "name": "Master Yi",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/8e0e462641e47b86e9e10e8f27f08dbb87dffaf8-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Mel",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/759c5501dda9a39525061225e0024b3742a0f382-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Milio",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/49db0ecb0ee7c82470b4c468062b056632c548bd-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Miss Fortune",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/ec2feb5bc10ae2fb645d240bf291f62049380856-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Mordekaiser",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/8515e3f6f0955eeab611bb8434556a031a970644-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Morgana",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/eccecc05caf593d9125e54cec2af8418eb891d07-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Nami",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/356d557a4c38e27a001e6498ec6cb58a97814739-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Nasus",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/11c5035096b35403af6d6fc19a4c9e474c6ce658-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Nautilus",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/b8ba22659d0bcd44b659c63eed609852ce334693-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Nidalee",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/55aff8863fe623be889c1754518fa21bf5a2ec33-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Nilah",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/ab18652f86c0d9840b79d9e1eeabdf3e780b9db2-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Nocturne",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/401c6039075be773174cc07a447fe37ede3f6edb-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Norra",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/6a1ba2f0d1178b81cf869741e94e9453ffd3e69f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": []
  },
  {
    "name": "Nunu & Willump",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/b62121686dbb3602f85a5184f2793e643a764fbb-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Olaf",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c7218ca3fa28cd4b2d8cbafb7f712c44b2c342a3-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Orianna",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/1f897c1d72ffd15041c1a014bf4ed244bede5dbe-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Ornn",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/be99d24fc00bc88a562e1fe0c1a0cfc2eb82a57d-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Suporte"
    ]
  },
  {
    "name": "Pantheon",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/269fda31aef7eb1c73466c4690cc08f9e4c04e37-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Poppy",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/f7d42547737f5b3df01743ae5e99f6f37193a45b-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Pyke",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/c3f5603716698795f749be1658cbd8296491f7a8-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Rakan",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/e2505693c2fa65dfa3ac5865f448666683759b5e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Rammus",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/2ac50d528c0505db1a35ab5663bb1783c977c72d-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Rek'Sai",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/5ad3c37bdbc3d60c8b8c72d621734b999df59173-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Rell",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/0b00075ef09190e496e780436963b3dcb2d35b68-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Renekton",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/d71da849a00e19983454e03e157ed91b55afb8e2-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Rengar",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/ab6887e69775c18bac138dbad45bc427ca111f6e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Riven",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/155ccc38a8bae3bbe20e50878b7c8c038d468b80-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Rumble",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/82ce17611af10fd53bd213ee25a95938b587a421-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Ryze",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/db6eed107ed96045dd1b7f83087493806b93c349-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top"
    ]
  },
  {
    "name": "Samira",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/b9ce1da2229255f5dc81bee1b5cecee3ed39e035-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Senna",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/61ec8874d20f8d60a2d2a0021af82bad225d10d1-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC",
      "Suporte"
    ]
  },
  {
    "name": "Seraphine",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/115574cabea3c98bffd4fc47378c8cd4edbb3340-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Mid"
    ]
  },
  {
    "name": "Sett",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/1a8806fa26c29d3cf363480f91e7af339a59e0f2-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Shen",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/71e3d7ca7d26158874a567f8a2d9d8bb5c11b1db-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Shyvana",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/2da9174190af1472ce49266702e17d113ce7697a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Singed",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/0acabb2aef28c1cdabcfa1cc97a3c55b946fa5aa-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Sion",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/4307bbb9f9bc476daf3fc9452a929f5200cc9174-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Sivir",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/d427ef3a36baeabb16d24e702e0a66a7a89f4db8-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Skarner",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/7829853403818fecfe447864e5359624a379c26d-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Smolder",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/471870cc28273c1a64bc9ace981133492225081c-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Sona",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/30d7e7b516c26e695678bf138cda3d27aceb8dbd-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Soraka",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/1cae735dc336de0b27054053760eb5bb69f5296f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Swain",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/343896be8966bbdfbaef4bb71fb9a956ea7e813a-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte",
      "Top"
    ]
  },
  {
    "name": "Sylas",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/5b7ed4d20c87a5f975e189ac397bc54e6c93f6d7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Syndra",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/afe2af12bc4093a1339e42253c60bb0abf54d5f3-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Taliyah",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/18126e948c466734781770a100bbaecba8526702-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Talon",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e35b396a540cd65db0b5f1a86d81662c74be4ddf-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Teemo",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/1a32e31a330157f441f3b007a28eea49036a7dd3-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Mid"
    ]
  },
  {
    "name": "Thresh",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/6d56721ba65a6740d8696205c2b0d4b60181330e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Tristana",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/17b80232bc951c5feefdfb43eb03abab8f3420fd-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Tryndamere",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/24c0c376e074f21b43184372f0aae7fa04defd63-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Twisted Fate",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/fc7e88a5c33bcc95df95189b80f32a644bb08208-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Twitch",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/4657f1ab80489515a2534b9fbe87b93e1a755533-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Urgot",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/7b5459e9b96913e08af78bba1323387f02bf712e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top"
    ]
  },
  {
    "name": "Varus",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/306929e43330e836c567b237f622e8372f2b0fb8-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Vayne",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/9353f647f42e40569934d15dc5b8d3fe77faaa48-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Veigar",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/a4070b89b69159d6aef2b2bbc517c7f87ac4e5b7-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte"
    ]
  },
  {
    "name": "Vel'Koz",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/7883ed4bc84dadddf1208b55e3c1327870f22e5e-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Suporte"
    ]
  },
  {
    "name": "Vex",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/dd071cb9c5d0c57224fe26cd7d303bbb5342e5bb-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Vi",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/a78c07fec8238af98971b5de942e77cb1c600922-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Viego",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/9d87fe0b943dabe1c3a5d0b42fa1b38961d5395b-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Viktor",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data/a181fcb11c7f7c423b3156f0482398ea7ef24379-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Vladimir",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/5b947e2d2b2c618c669a6d87ac1248d4611c67f2-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top"
    ]
  },
  {
    "name": "Volibear",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/717020ebeb667da0a0061c55015d175d0d5a88d5-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Warwick",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/3877115ff2db8522cc9e9c87ed554c02dcd774c6-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Wukong",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/10d97ab0a3d1852eca0803ebb8ad063fb923c76b-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle",
      "Top"
    ]
  },
  {
    "name": "Xayah",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/e215e85898f1f9a52924136d1c6dab0dcf782ed6-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Xin Zhao",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/5335eb9ededf36af430339ae00d178508f163e3c-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Jungle"
    ]
  },
  {
    "name": "Yasuo",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/4bb74e4eced7ff33fff5853da95aa4ae8044e417-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top"
    ]
  },
  {
    "name": "Yone",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/2acc4e225bed2896719dc80233f9dec80b490748-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Top",
      "Jungle"
    ]
  },
  {
    "name": "Yunara",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/50157a1e1a9597825b3bcfac15b87c0cbac94450-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Yuumi",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/97c4e293f961cade702300981a4f2f80e8a844af-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Zed",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/5aec4f6c69c30415dfa03c58c3e7bcee36992649-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid",
      "Jungle"
    ]
  },
  {
    "name": "Zeri",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/ded1acb06a88316f32c54be24083209440fa19c2-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "ADC"
    ]
  },
  {
    "name": "Ziggs",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/12dfd0ae9fa0de33d5c617dc69fab205e5a5733f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Zilean",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/968798e27ba225183db6ca6edfaa92def0acd74e-285x328.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte"
    ]
  },
  {
    "name": "Zoe",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/2d29638a3813e14c520f8de5d7275caea925c934-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Mid"
    ]
  },
  {
    "name": "Zyra",
    "image": "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/cce39159a887f0405d9ed13750b16f8bccdb417f-285x323.jpg?accountingTag=WR&fm=jpg&q=80&w=285",
    "lanes": [
      "Suporte",
      "Mid"
    ]
  }
];

export const championKey = (name: string) => {
  const key = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return key === "nunu" ? "nunuwillump" : key;
};
export function findChampion(name: string) { return WILD_RIFT_CHAMPIONS.find((champ) => championKey(champ.name) === championKey(name)); }
export function filterChampions(query: string, lane: PickLane | "Todas") {
  const key = championKey(query);
  return WILD_RIFT_CHAMPIONS.filter((champ) => (lane === "Todas" || champ.lanes.includes(lane)) && championKey(champ.name).includes(key));
}
