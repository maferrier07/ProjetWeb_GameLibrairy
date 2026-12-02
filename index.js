const express = require("express");
const app = express();
const PORT = 8080;

const hbs = require("hbs");
const path = require("path");

// Configuration de Handlebars pour Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials"));

app.use(express.static("public"));

const db = require("./db");
const {gamesTable, editorsTable, tagsTable, gameTags} = require("./db/schema");
const { desc, eq } = require("drizzle-orm");

const multer = require("multer");
const upload = multer({
    fileFilter(req, file, cb) {
        if(!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
            return cb( new Error('Please upload a valid image file'))
        }   
        cb(undefined, true)
    },
    dest: '/public/uploads/' 
});

app.get("/", async (req, res) => {
    const FiveBestRateGame = await db
        .select()
        .from(gamesTable)
        .orderBy(desc(gamesTable.mark))
        .limit(5);

    const PinGame = await db
        .select()
        .from(gamesTable)
        .where(eq(gamesTable.isPin, true))
        .orderBy(gamesTable.name);

    res.render("index", { FiveBestRateGame, PinGame });
});

app.get("/games", async (req, res) => {
    const games = await db
        .select()
        .from(gamesTable)
        .orderBy(gamesTable.name);

    res.render("games/librairy", { games });
});

app.post("/games/:id/pin", async (req, res) => {
    const id = Number(req.params.id);

    const [game] = await db
        .select()
        .from(gamesTable)
        .where(eq(gamesTable.id, id));

    if (!game) {
        return res.status(404).json({ error: "Jeu introuvable" });
    }

    const isPin = !game.isPin;

    await db
        .update(gamesTable)
        .set({ isPin })
        .where(eq(gamesTable.id, id));

    res.json({ isPin });
});

app.get("/games/:id", async (req, res) => {

    const gameID = Number(req.params.id);

    // Récupération du jeu et de son éditeur
    const result = await db
        .select({
            game: gamesTable,
            editor: editorsTable.name
        })
        .from(gamesTable)
        .leftJoin(
            editorsTable,
            eq(gamesTable.editorID, editorsTable.id)
        )
        .where(eq(gamesTable.id, gameID));

    if (result.length === 0) {
        return res.status(404).send("Jeu introuvable");
    }

    const game = result[0].game;
    const editor = result[0].editor;

    // Récupération des tags du jeu
    const tags = await db
        .select({
            name: tagsTable.feature
        })
        .from(gameTags)
        .innerJoin(
            tagsTable,
            eq(gameTags.tagID, tagsTable.id)
        )
        .where(eq(gameTags.gameID, game.id));

    const tagNames = [];

    for (const tag of tags) {
        tagNames.push(tag.name);
    }
    // Affichage de la page
    res.render("games/details", {
        game,
        editor: editor || "Éditeur inconnu",
        tags: tagNames
    });

});

app.get("/editors/:id", async (req, res) => {

    const editorID = Number(req.params.id);

    // Récupération du jeu et de son éditeur
    const result = await db
        .select()
        .from(editorsTable)
        .where(eq(editorsTable.id, editorID));

    if (result.length === 0) {
        return res.status(404).send("Editeur introuvable");
    }

    const editor = result[0];
    // Affichage de la page
    res.render("editors/editor", {editor});

});

app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
