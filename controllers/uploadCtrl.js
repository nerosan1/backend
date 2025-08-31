

const ReadUpload = async (req, res) => {
    const fileData = req.file
    console.log("check file data",fileData)

    return res.status(200).json('OK')
}

module.exports = ReadUpload