const router = require('express').Router()
const cloudinary = require('cloudinary').v2
const authAdmin = require('../middleware/authAdmin')
const auth = require('../middleware/auth')
const fs = require('fs')


cloudinary.config({
    cloud_name: process.env.CLOUND_NAME,
    api_key: process.env.CLOUND_API_KEY,
    api_secret: process.env.CLOUND_API_SECRET
})

router.post('/upload', auth, authAdmin, async (req, res) => {
    try {

        if (!req.files || Object.keys(req.files).length === 0)
            return res.status(400).json({ msg: "No files were uploaded!" })

        const file = req.files.file;
        if (file.size > 1024 * 1024) {
            removeTmp(file.tempFilePath)
            return res.status(400).json({ msg: "Size to large" })
        }
        if (file.mimetype !== 'image/jpeg' && file.mimetype !== 'image/png') {
            removeTmp(file.tempFilePath)
            return res.status(400).json({ msg: "File format is incorrect." })
        }

        cloudinary.uploader.upload(file.tempFilePath, { folder: "ecommerce" }, async (err, result) => {
            if (err) throw err;
            removeTmp(file.tempFilePath)

            res.json({ public_id: result.public_id, url: result.secure_url })
        })

    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
})

router.post('/delete',auth, authAdmin, (req, res) => {

    try {
        const { public_id } = req.body;
        if (!public_id) return res.status(500).json({ msg: "No images selected" })

        cloudinary.uploader.destroy(public_id, (err, result) => {
            if(err) throw err;

            return res.json({msg: "Deleted image"})
        })
    } catch (err) {
        return res.status(500).json({ msg: err.message })
    }
})
const removeTmp = (path) => {
    fs.unlink(path, err => {
        if (err) throw err;
    })
}
module.exports = router