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
            tagID: tagsTable.id,
            tagName: tagsTable.feature
        })
        .from(gameTags)
        .innerJoin(
            tagsTable,
            eq(gameTags.tagID, tagsTable.id)
        )
        .where(eq(gameTags.gameID, game.id));

    // Affichage de la page
    res.render("games/details", {
        game,
        editor: editor || "Éditeur inconnu",
        tags: tags
    });

});

app.get("/editors", async (req, res) => {
    // Récupération du jeu et de son éditeur
    const editors = await db
        .select()
        .from(editorsTable)

    // Affichage de la page
    res.render("editors/editors", {editors});

})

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

app.get("/tags", async (req, res) => {
    // Récupération du jeu et de son éditeur
    const tags = await db
        .select()
        .from(tagsTable)

    // Affichage de la page
    res.render("tags/tags", {tags});
})

app.get("/tags/:id", async (req, res) => {

    const tagID = Number(req.params.id);

    // Récupération du jeu et de son éditeur
    const result = await db
        .select()
        .from(tagsTable)
        .where(eq(tagsTable.id, tagID));


    if (result.length === 0) {
        return res.status(404).send("Tag introuvable");
    }

    const tag = result[0];

    const gamesWithTag = await db
        .select({
            id: gamesTable.id,
            image: gamesTable.image,
            name: gamesTable.name
        })
        .from(gameTags)
        .innerJoin(
            gamesTable,
            eq(gamesTable.id, gameTags.gameID)
        )
        .where(eq(gameTags.tagID, tagID));

    // Affichage de la page
    res.render("tags/tag", {tag, gamesWithTag});
});

app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
