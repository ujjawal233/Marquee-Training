const fs = require('fs')
const users = fs.readFileSync('users.json','utf-8')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')


function postregister(req,res){
    console.log(req.body)
let userarray = JSON.parse(users)

let user = userarray.find(usr=>usr.email == req.body.useremail)
if(user!=undefined){
    res.send("tum pahle se registerd ho ")
}else{

    if(req.body.username == undefined || req.body.useremail == undefined || req.body.userpassword == undefined){
        res.send("bhaiya sahi se form fill karo")
    }

 // hashing the password
let hash = bcrypt.hashSync(req.body.userpassword,6)
userarray.push({
    id: userarray.length +1,
    name: req.body.username,
    email : req.body.useremail,
    password: hash
})

fs.writeFileSync('users.json',JSON.stringify(userarray) , 'utf-8')

    res.send("hogya")
}
}

module.exports = postregister