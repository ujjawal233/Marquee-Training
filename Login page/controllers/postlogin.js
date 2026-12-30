const fs = require('fs')
const users = fs.readFileSync('users.json','utf-8')
const jwt = require('jsonwebtoken')
const { chabi } = require('../authConfig')
const bcrypt = require('bcrypt')

function postlogin(req,res){
    console.log(req.cookies)
    let userarray = JSON.parse(users)
    let user = userarray.find(usr=>usr.email == req.body.useremail)
if(user!=undefined){
    let kyapasswordsahihai = bcrypt.compareSync(req.body.userpassword,user.password)
    if(kyapasswordsahihai){
        let token = jwt.sign({email:user.email},chabi,{expiresIn:'20min'})
        console.log(token)
        res.cookie('jwttoken',token,{maxAge:20000,httpOnly:true})
        res.cookie('useremail',user.email,{maxAge:20000,httpOnly:true})
        res.send("login successful")
    }else{
        res.send("bhaiya sahi password dalo")
    }
}else{
    res.send("bhai phale rgister karke aao")
}}

module.exports = postlogin