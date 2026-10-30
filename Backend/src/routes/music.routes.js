const express = require('express');
const musicController = require("../controllers/music.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage()
})

const router = express.Router();

router.post("/upload",upload.single("music"), musicController.createMusic)

router.post("/album", musicController.createAlbum)

router.get("/", authMiddleware.authUser, musicController.getAllMusics)

module.exports = router;