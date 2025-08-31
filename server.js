require('dotenv').config();
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const fileUpload = require('express-fileupload')
const cookieParser = require('cookie-parser')
const bodyParser = require('body-parser')

const uploadCloud = require('./middleware/uploader')

const app = express()
app.use(express.json())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({extended: true}))
app.use(cookieParser())
app.use(cors({ credentials: true, origin: true }));
app.use(fileUpload(
    {
        useTempFiles: true
    }
))
app.use('/user', require('./Routes/userRouter'))
app.use('/api', require('./Routes/categoryRouter'))
app.use('/api', require('./Routes/upload'))
app.use('/api', require('./Routes/productRouter'))
app.use('/api', require('./Routes/paymentRouter'))


const URI = process.env.MONGODB_URL

mongoose.connect(URI, {
    useCreateIndex: true,
    useFindAndModify: false,
    useNewUrlParser: true,
    useUnifiedTopology: true

}, err => {
    if (err) { throw err; }
    else {
        console.log('connected to mongoDb')
    }
})
app.get('/', (req, res) => {
    res.json({
        msg: "hello hahahahahhaha"
    })
})
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('Server is running on port ', PORT)
})
