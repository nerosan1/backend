const Users = require('../models/userModels')
const Payments = require('../models/PaymentModel')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken');

let register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await Users.findOne({ email })
        if (user)
            return res.status(400).json({ msg: "The email already exists." })

        if (password.length < 6)
            return res.status(400).json({ msg: "Password is at least 6 characters long." })


        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = new Users({
            name, email, password: hashedPassword
        })
        await newUser.save();

        const accesstoken = createAccessToken({
            id: newUser._id
        })
        const refreshtoken = createRefreshToken({
            id: newUser._id
        })

        res.cookie('refreshtoken', refreshtoken, {
            httpOnly: true,
            path: '/user/refresh_token',
            maxAge: 7*24*60*60*1000
        })


        res.json({ accesstoken });



    } catch (error) {

        return res.status(500).json({
            msg: error.message
        })
    }
}
let refreshToken = (req, res) => {
    try {
        const rf_token = req.cookies.refreshtoken;
        if (!rf_token) return res.status(400).json({ msg: "Khong co token" })
        jwt.verify(rf_token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) return res.status(400).json({ msg: "Please login or register!" })
            const accesstoken = createAccessToken({ id: user.id })
            res.status(200).json({ accesstoken })
        })

    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }

}
let login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // if(!email || !password){
        //     return res.status(400).json({ msg: "Missing parameter" })
        // }
        const user = await Users.findOne({ email })

        if (!user) {
            return res.status(400).json({ msg: "User not found" })
        } else {

            const isMatch = await bcrypt.compare(password, user.password)
            if (!isMatch)
                return res.status(400).json({ msg: "Wrong password!" })


            const accesstoken = createAccessToken({
                id: user._id
            })

            const refreshtoken = createRefreshToken({
                id: user._id
            })

            res.cookie('refreshtoken', refreshtoken, {
                httpOnly: true,
                path: '/user/refresh_token',
                maxAge: 7*24*60*60*1000 
            })
            res.json({ accesstoken })
        }


    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
}

let logout = async (req, res) => {
    try {
        res.clearCookie('refreshtoken', { path: '/user/refresh_token' })
        return res.json({ msg: "Logged out" })
    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
}

let getUser = async (req, res) => {
    try {
        const user = await Users.findById(req.user.id).select('-password')
        if (!user) return res.status(400).json({ msg: "User not found!" })
        res.json(user)
    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
}

let addcart = async (req, res) => {
    try {
        const user = await Users.findById(req.user.id)
        if(!user) return res.status(400).json({msg: "User does not exist."})
        await Users.findOneAndUpdate({_id: req.user.id}, {
            cart: req.body.cart
        })
    } catch (error) {
        return res.status(500).json({ msg: error.message })
        
    }
}

let history = async (req, res) => {
    try {
       const history = await Payments.find({user_id: req.user.id});
       res.json(history)
    } catch (error) {
        return res.status(500).json({ msg: error.message })
        
    }
}
let getAllHistory = async (req, res) => {
    try {
        const history = await Payments.find()
        res.json(history);
    } catch (error) {
        return res.status(500).json({ msg: error.message });
    }
}













const createAccessToken = (user) => {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1d' })
}
const createRefreshToken = (user) => {
    return jwt.sign(user, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' })
}

module.exports = {
    register,
    refreshToken,
    login,
    logout,
    getUser,
    addcart,
    history,
    getAllHistory
}