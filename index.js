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
app.use(express.urlencoded({extended: true})); //Utile pour recuperer les valeurs des posts

const db = require("./db");
const { gamesTable, gameTags } = require("./db/schema");
const { desc, eq } = require("drizzle-orm");

app.get("/", async (req, res) => {
    const FiveBestRateGame = await db
        .select()
        .from(gamesTable)
        .orderBy(desc(gamesTable.mark))
        .limit(5);
    res.render("index", { FiveBestRateGame });
});

/////Modification/////
//Affichage des modifications
const {tagsTable} = require("./db/schema");
app.get("/modify", async (req, res) => {
    const allTag = await db
        .select()
        .from(tagsTable);

    const allGame = await db
        .select()
        .from(gamesTable);
    res.render("modify", {allTag, allGame});
});


//Interface de modification des tags
app.get("/modifyTag/:id", async(req, res) => {
    const currentFeature = await db
        .select({feature: tagsTable.feature})
        .from(tagsTable)
        .where(eq(tagsTable.id, req.params.id));
    res.render("tagModification", {currentFeature});
});
//Modification des tags dans la base et redirection
app.post("/modifyTag/:id", async(req, res) => {
    const modify = await db 
        .update(tagsTable)
        .set({feature: req.body.feature})
        .where(eq(tagsTable.id, req.params.id));
    res.status(204).redirect('/');
});


//Interface de modification des jeux
app.get("/modifyGame/:id", async (req,res) => {
    const currentGame = await db 
        .select({name: gamesTable.name,
            releaseDate: gamesTable.releaseDate,
            PEGI: gamesTable.PEGI,
            mark: gamesTable.mark,
            description: gamesTable.description
        })
        .from(gamesTable)
        .where(eq(gamesTable.id, req.params.id));
    res.render("gameModification", {currentGame});
});

app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
