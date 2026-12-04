const db = require("./index");
const { gamesTable, nationality, editorsTable, tagsTable, gameTags } = require("./schema");
const { countries, ImgToUrl, GetNationalityID, GetTagsID, getEditorID } = require("../utils");

const editors = [
    { birthDate : "1889", name : "Nintendo", nationality : GetNationalityID("Japan") },
    { birthDate : "1998", name : "Rockstar", nationality : GetNationalityID("United States") },
    { birthDate : "1979", name : "Activision", nationality : GetNationalityID("United States") },
    { birthDate : "2009", name : "Mojang", nationality : GetNationalityID("Sweden") },
    { birthDate : "1991", name : "Epic Games", nationality : GetNationalityID("United States") }

];

const games = [
    { editor : "Nintendo", releaseDate : "2001-11-21", name : "Super Smash Bros Melee", PEGI : 3, mark : 18, imagePath : "public/image/ssbm_logo.png", tags : ["Fighting", "Multiplayer"], description : "Super Smash Bros. Melee, souvent abrégé en SSBM ou tout simplement Melee, connu au Japon sous le nom de Dairantō Smash Brothers DX (大乱闘スマッシュブラザーズDX, Dairantō Sumasshu Burazāzu Derakkusu?), est un jeu de combat sorti sur GameCube en 2001 et 2002. Il est la suite de Super Smash Bros, sorti sur Nintendo 64 en 1999, et il a été suivi de Super Smash Bros. Brawl, sorti sur Wii en 2008. Le jeu a été développé par HAL Laboratory avec Masahiro Sakurai à la tête de la production.", isPin : true},
    { editor : "Rockstar", releaseDate : "2026-11-19", name : "GTA VI", PEGI : 18, mark : 20, imagePath : "public/image/gta6_logo.png", tags : ["Action-Adventure"], description : "Grand Theft Auto VI (plus communément GTA VI ou GTA 6) est un jeu vidéo d'action-aventure à monde ouvert, développé et édité par Rockstar Games, sorti le 19 novembre 2026 sur PlayStation 5 et Xbox Series. Il s'agit du sixième jeu principal de la série Grand Theft Auto, et du dix-septième épisode de la franchise de Rockstar, depuis le premier opus en 1997.", isPin : true},
    { editor : "Activision", releaseDate : "2026-10-23", name : "Call of Duty Modern Warfare 4", PEGI : 18, mark : 13, imagePath : "public/image/codmw4_logo.png", tags : ["Fighting"], description : "Call of Duty : Modern Warfare 4 est un jeu de tir à la première personne développé par Infinity Ward et publié par Activision, sorti le 23 octobre 2026. Il est disponible sur Nintendo Switch 2, PlayStation 5, Windows et Xbox Series X/S.", isPin : false},
    { editor : "Mojang", releaseDate : "2011-05-17", name : "Minecraft", PEGI : 3, mark : 17, imagePath : "public/image/minecraft_logo.png", tags : ["Adventure", "Multiplayer"], description : "Minecraft est un jeu vidéo de type aventure « bac à sable » développé par le Suédois Markus Persson, alias Notch, puis par la société Mojang Studios. Il s'agit d'un univers composé de voxels et généré de façon procédurale, qui intègre un système d'artisanat axé sur la collecte puis la transformation de ressources naturelles (minéralogiques, fossiles, animales et végétales).", isPin : true},
    { editor : "Epic Games", releaseDate : "2017-08-25", name : "Fortnite", PEGI :16, mark : 14, imagePath : "public/image/fortnite_logo.png", tags : ["Battle Royal", "Multiplayer"], description : "Fortnite est un jeu en ligne développé par Epic Games sous la forme de différents modes de jeu qui partagent le même gameplay général et le même moteur de jeu. Les deux premiers modes de jeu sont Fortnite : Sauver le monde, un jeu coopératif de tir et de survie conçu pour quatre joueurs au maximum et dont le but est de combattre des zombies et de défendre des objets à l'aide de fortifications, et Fortnite Battle Royale, un jeu de battle royale en free-to-play où jusqu'à 90 (Temporaire) joueurs se battent entre eux jusqu'au dernier survivant. Plusieurs autres modes de jeu sont ensuite ajoutés.", isPin : false}
];

const tags = [
    "Fighting", "Multiplayer", "Action-Adventure", "Battle Royal", "Adventure"
];

async function seedNationalities() {
    const rows = countries.map((country) => ({ country }));
    await db.insert(nationality).values(rows).onConflictDoNothing();
};


async function seedTags() {
    const rows = tags.map((feature) => ({ feature }));
    await db.insert(tagsTable).values(rows).onConflictDoNothing().returning();
};

let editorsID = [];
async function seedEditors() {
    for (const editor of editors) {
        const [newEditor] = await db.insert(editorsTable).values(editor).onConflictDoNothing().returning();
        editorsID.push(newEditor);
    }
};

async function seedGames() {
    let tagsID = await db.select().from(tagsTable);
    for (const { imagePath, editor, tags, ...game } of games) {
        const image = await ImgToUrl(imagePath);
        const editorID = getEditorID(editorsID, editor);
        const [ newGame ] = await db.insert(gamesTable).values({ editorID, ...game, image }).onConflictDoNothing().returning();

        
        const gameID = newGame.id;
        for (const tag of tags) {
            const tagID = GetTagsID(tagsID, tag);
            await db.insert(gameTags).values({ tagID, gameID }).onConflictDoNothing();
        }
    }
};

async function main() {
    await db.delete(gameTags);
    await db.delete(gamesTable);
    await db.delete(editorsTable);

    await seedNationalities();
    await seedTags();
    await seedEditors();
    await seedGames();
};

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });