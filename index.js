const express = require("express");
const app = express();
const PORT = 8080;

const hbs = require("hbs");
const path = require("path");

// Configuration de Handlebars pour Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials"));


const { features } = require("process");
hbs.registerHelper('eq', function (a, b){
    return a === b;
});
hbs.registerHelper('formatDate', function(date) {
    if(!date)
        return '';
    return new Date(date).toISOString().split('T')[0];
});

app.use(express.static("public"));
app.use(express.urlencoded({extended: true})); //Utile pour recuperer les valeurs des posts

const db = require("./db");
const {gamesTable, editorsTable, tagsTable, gameTags, nationality} = require("./db/schema");
const { desc, eq } = require("drizzle-orm");
const { countries, ImgToUrl } = require("./utils");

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

    const result = await db
        .select({
            id: editorsTable.id,
            name: editorsTable.name,
            birthDate: editorsTable.birthDate,
            nationality: nationality.country
        })
        .from(editorsTable)
        .leftJoin(
            nationality,
            eq(editorsTable.nationality, nationality.id)
        )
        .where(eq(editorsTable.id, editorID));

    if (result.length === 0) {
        return res.status(404).send("Éditeur introuvable");
    }

    const editor = result[0];
    const games = await db
    .select()
    .from(gamesTable)
    .where(eq(gamesTable.editorID, editorID));

    // Affichage de la page
    res.render("editors/editor", { editor, games });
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

/////Modification/////
//Affichage des modifications
app.get("/modify", async (req, res) => {
    const allTag = await db
        .select()
        .from(tagsTable);

    const allGame = await db
        .select()
        .from(gamesTable);

    const allEditor = await db
        .select()
        .from(editorsTable);

    res.render("modification/modify", {allTag, allGame, allEditor});
});


//Interface de modification des tags
app.get("/modifyTag/:id", async(req, res) => {
    const currentFeature = await db
        .select({feature: tagsTable.feature})
        .from(tagsTable)
        .where(eq(tagsTable.id, req.params.id));
    res.render("modification/tagModification", {currentFeature});
});
//Modification des tags dans la base et redirection
app.post("/modifyTag/:id", async(req, res) => {
    const modify = await db 
        .update(tagsTable)
        .set({feature: req.body.feature})
        .where(eq(tagsTable.id, req.params.id));
    res.status(201).redirect('/');
});


//Interface de modification des jeux
app.get("/modifyGame/:id", async (req,res) => {
    const currentGame = await db 
        .select({name: gamesTable.name,
            editorID: gamesTable.editorID,
            releaseDate: gamesTable.releaseDate,
            PEGI: gamesTable.PEGI,
            mark: gamesTable.mark,
            description: gamesTable.description,
            gameID : gamesTable.id
        })
        .from(gamesTable)
        .where(eq(gamesTable.id, req.params.id));

    const allEditor = await db
        .select()
        .from(editorsTable);

    const relationTag = await db
        .select()
        .from(gameTags);

    const allTag = await db
        .select()
        .from(tagsTable);

    res.render("modification/gameModification", {currentGame, allEditor, relationTag, allTag});
});

//Modification des jeux dans la base
app.post("/modifyGame/:id", async(req, res)=> {
    const modifyGame = await db 
        .update(gamesTable)
        .set({releaseDate: req.body.releaseDate,
            editorID: req.body.editor,
            name: req.body.name,
            PEGI: req.body.pegi,
            mark: req.body.mark,
            description: req.body.description
        })
        .where(eq(gamesTable.id, req.params.id));

    if (!Array.isArray(req.body.tag))
    {
        const modifyTagAssociation = await db
            .update(gameTags)
            .set({tagID : req.body.tag})
            .where(eq(gameTags.gameID, req.params.id));
    }
    else{
        for (let i = 0; i < req.body.tag.length; ++i)
        {
            await db
                .delete(gameTags)
                .where(eq(gameTags.gameID, req.params.id));
        }

        for (let i = 0; i < req.body.tag.length; ++i)
        {
            await db
                .insert(gameTags)
                .values({gameID : req.params.id,
                    tagID : req.body.tag[i]}
                );
        }
    }

    res.status(201).redirect("/");
});



//Interface de modification des editeurs
app.get("/modifyEditor/:id", async(req, res) => {
    const currentEditor = await db  
        .select()
        .from(editorsTable)
        .where(eq(editorsTable.id, req.params.id));

    const allNationality = await db
        .select()
        .from(nationality);
        

    res.render("modification/editorModification", {currentEditor, allNationality});
});

//Modification des editeurs dans la base
app.post("/modifyEditor/:id", async (req,res) => {
    const modify = await db
        .update(editorsTable)
        .set({name: req.body.name,
            birthDate: req.body.birthdate,
            nationality: req.body.nationality
        })
        .where(eq(editorsTable.id, req.params.id));

    res.status(201).redirect("/");
});

app.get("/addgame", async (req,res) =>{
    const Tags = await db
        .select()
        .from(tagsTable);
    const Editors = await db
        .select()
        .from(editorsTable);
    res.render("games/addgame.hbs", {Tags , Editors});
});

app.get("/addeditor", async (req,res) =>{
    const Natio = await db
        .select()
        .from(nationality);
    res.render("editors/addeditor.hbs", {Natio});
});

app.get("/addtag", async (req,res) =>{
    res.render("tags/addtag.hbs");
});

app.post("/addingGame", async (req,res) =>{
    const {
        GName,
        GDate,
        GPegi,
        GMark,
        GDesc,
        GEditor
    } = req.body;
    await db.insert(gamesTable).values({
        editorID: GEditor,
        releaseDate: GDate,
        name: GName,
        PEGI: GPegi,
        mark: GMark,
        description: GDesc,
        image: await ImgToUrl("public/image/base_img.png") 
    });
    res.redirect("/");
});

app.post("/addingEditor", async (req,res) =>{
    const {
        EName,
        EDate,
        ENatio
    } = req.body;
    await db.insert(editorsTable).values({
        birthDate: EDate,
        name: EName,
        nationality: ENatio
    });
    res.redirect("/");
});

app.post("/addingTag", async (req,res) =>{
    const {
        TFeature
    } = req.body;
    await db.insert(tagsTable).values({
        feature: TFeature
    });
    res.redirect("/");
});

app.get("/delete/game/:id", async (req,res) =>{
    await db.delete(gameTags).where(eq(gameTags.gameID, req.params.id));
    await db.delete(gamesTable).where(eq(gamesTable.id, req.params.id));
    res.redirect("/");
});

app.get("/delete/tag/:id", async (req,res) =>{
    await db.delete(gameTags).where(eq(gameTags.tagID, req.params.id));
    await db.delete(tagsTable).where(eq(tagsTable.id, req.params.id));
    res.redirect("/");
});

app.get("/delete/editor/:id", async (req,res) =>{
    await db.update(gamesTable).set({editorID : null}).where(eq(gamesTable.editorID, req.params.id))
    await db.delete(editorsTable).where(eq(editorsTable.id, req.params.id));
    res.redirect("/");
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render("error/error", {error: "500 : Something gone wrong !"});
});

<<<<<<< HEAD
app.use((req, res) => {
    res.status(404).send("Ressource Not Found");
=======
app.use((err, req, res, next) => {
    res.status(404).render("error/error", {error : "404 : Ressource Not Found"});
>>>>>>> 6b38a2104606ce712b5b057109d8b81fa72155e7
});



app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
