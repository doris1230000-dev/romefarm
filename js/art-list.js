/* 正式圖：放在 assets/art/，左邊是檔名（不含 .png），右邊是遊戲裡的寬度（64 = 一格） */
window.ART_FILES = {
  b_house: 300, b_school: 330, b_smith: 320, b_shop: 330, b_flower: 290, b_magic: 290, b_clinic: 290, b_barn: 290, b_furn: 268, b_stall: 232, o_altar: 112, o_stump: 88, o_rock: 80, o_stove: 92, o_box: 84, o_board: 116,
  por_liv: 100, por_vera: 100, por_ceres: 100, por_dune: 100, por_leon: 100, por_hero: 100, face_leon: 64, it_wheat: 42, it_tomato: 42, por_popo: 100, face_dune: 64, dish_soup: 42, dish_pancake: 42, it_wood: 42, it_ore: 42, face_liv: 64, face_vera: 64, face_ceres: 64,
  dish_bakedpotato: 42, dish_tomatoegg: 42, ui_hoe: 42, ui_can: 42, ui_seed: 42, it_mushroom: 42, it_herb: 42, gear_bow: 42, gear_staff: 42, gear_mace: 42,
  gear_shield: 42, gear_tower: 42, gear_jelly: 42, gear_short: 42, gear_knight: 42, gear_dew: 42, hat_cloth: 42, hat_leather: 42, hat_wreath: 42, hat_miner: 42, hat_slime: 42,
  it_goldegg: 42, it_duckegg: 42, it_honey: 42, it_wax: 42, it_feather: 42, it_spore: 42, it_cap: 42, it_starfur: 42, it_rune: 42, it_honeymilk: 42, it_fluff: 42, it_dew: 42, it_crystal: 42, it_claw: 42, it_fang: 42, it_bristle: 42, it_truffle: 42, it_egg: 42, it_gel: 42, it_tail: 42, it_tusk: 42, it_amber: 42, it_root: 42, it_purewax: 42, it_wolfclaw: 42, gear_star: 42, gear_glow: 42, gear_rain: 42, gear_claw: 42, gear_aqua: 42, fx_sting: 32, dish_truffle: 42,
  sk_w0: 42, sk_wa: 42, sk_wb: 42, sk_f0: 42, sk_fw: 42, sk_fm: 42,
  it_moss: 42, it_fur: 42, it_spring: 42, it_bellbit: 42, it_talis: 42, it_rust: 42, it_rivet: 42, it_shell: 42, it_gear: 42, it_slag: 42, it_snowfur: 42, it_icedust: 42, it_wildberry: 42, it_plume: 42, it_iceberry: 42, gear_talis: 42, gear_cog: 42, gear_plume: 42,
  por_xilo: 100, face_xilo: 64, por_ewan: 100, face_ewan: 64, por_ge: 100, face_ge: 64, por_kidb: 100, face_kidb: 64, por_kidg: 100, face_kidg: 64, face_baby: 64, k_crib: 156, b_post: 236, o_bell: 150, o_hook: 150, o_bellbody: 74, o_pillar: 104, o_pillar_3: 104, o_furnace: 96,
  por_barton: 100, por_dolly: 100, face_barton: 64, face_dolly: 64, it_strawberry: 42, it_corn: 42, it_pumpkin: 42, it_radish: 42, it_apple: 42, it_peach: 42, it_orange: 42, it_cherry: 42, it_milk: 42, it_wool: 42, it_doll: 42, tree_apple: 44, tree_peach: 44, tree_orange: 44, tree_cherry: 44, ft_sapling: 64, ftree_0: 150, it_cucumber: 42, it_hay: 42, it_feed: 42, it_mfeed: 42, it_ring: 42, it_snack: 42, it_bless: 42, o_trough0: 132, o_trough1: 132, ft_apple: 24, ft_peach: 24, ft_orange: 24, ft_cherry: 26,
  dish_strawcake: 42, dish_custard: 42, dish_cookie: 42, dish_pizza: 42, dish_icecream: 42, dish_peachtart: 42, dish_pumpkinpie: 42, dish_cheesecake: 42, dish_cornbread: 42, dish_honeycake: 42,
  dish_corn: 42, dish_strawmilk: 42, dish_applepie: 42, dish_orange: 42, dish_pumpkin: 42, dish_radish: 42,
  dish_skewer: 42, dish_salad: 42, dish_toast: 42, dish_garden: 42, dish_tea: 42, dish_pie: 42, dish_jelly: 42, dish_pasta: 42, dish_medley: 42, dish_mushegg: 42, dish_stew: 42, it_pow: 42, it_grd: 42, it_win: 42, it_elx: 42, gear_fang: 42, gear_wolf: 42, gear_gel: 42, gear_herb: 42, gear_tusk: 42, gear_cloak: 42, gear_charm: 42, gear_sachet: 42,
};
['mia', 'noa', 'erin', 'emma', 'ruby'].forEach(k => { window.ART_FILES['por_' + k] = 100; window.ART_FILES['face_' + k] = 64; });
['cherry', 'peach', 'apple', 'orange'].forEach(k => [1, 2, 3].forEach(n => { window.ART_FILES[`ftree_${k}_${n}`] = 150; }));
['potato', 'wheat', 'tomato', 'berry', 'cucumber', 'strawberry', 'corn', 'pumpkin', 'radish'].forEach(k => ['sprout', 'grow', 'ripe'].forEach(s => { window.ART_FILES[`crop_${k}_${s}`] = 64; }));
