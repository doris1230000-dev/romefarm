/* 正式圖：放在 assets/art/，左邊是檔名（不含 .png），右邊是遊戲裡的寬度（64 = 一格） */
window.ART_FILES = {
  b_house: 300, b_school: 330, b_smith: 320, b_shop: 330, b_flower: 290, b_magic: 290, b_clinic: 290, b_barn: 290, b_furn: 268, b_stall: 232, o_altar: 112, o_stump: 88, o_rock: 80, o_stove: 92, o_box: 84, o_board: 116,
  por_liv: 100, por_vera: 100, por_ceres: 100, por_dune: 100, por_leon: 100, por_hero: 100, face_leon: 64, it_wheat: 42, it_tomato: 42, por_popo: 100, face_dune: 64, dish_soup: 42, dish_pancake: 42, it_wood: 42, it_ore: 42, face_liv: 64, face_vera: 64, face_ceres: 64,
  dish_bakedpotato: 42, dish_tomatoegg: 42, ui_hoe: 42, ui_can: 42, ui_seed: 42, it_mushroom: 42, it_herb: 42, gear_bow: 42, gear_staff: 42, gear_mace: 42,
  gear_shield: 42, gear_tower: 42, gear_jelly: 42, gear_short: 42, gear_knight: 42, gear_dew: 42, hat_cloth: 42, hat_leather: 42, hat_wreath: 42, hat_miner: 42, hat_slime: 42,
  dish_skewer: 42, dish_salad: 42, dish_toast: 42, dish_garden: 42, dish_tea: 42, dish_pie: 42, dish_jelly: 42, dish_pasta: 42, dish_medley: 42, dish_mushegg: 42, dish_stew: 42, it_pow: 42, it_grd: 42, it_win: 42, it_elx: 42, gear_fang: 42, gear_wolf: 42, gear_gel: 42, gear_herb: 42, gear_tusk: 42, gear_cloak: 42, gear_charm: 42, gear_sachet: 42,
};
['potato', 'wheat', 'tomato', 'berry'].forEach(k => ['sprout', 'grow', 'ripe'].forEach(s => { window.ART_FILES[`crop_${k}_${s}`] = 64; }));
