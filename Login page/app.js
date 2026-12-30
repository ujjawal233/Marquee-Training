const http = require('http')
const fs = require('fs')
//const homepage = fs.readFileSync('home.html','utf-8')
//const coursepage = fs.readFileSync('courses.html','utf-8')
const coursesdata = fs.readFileSync('courses.json','utf-8')
const team = fs.readFileSync('teammembers.json','utf-8')
//const registerpage = fs.readFileSync("register.html",'utf-8')
const users = fs.readFileSync('users.json','utf-8')
const orders = fs.readFileSync('orders.json','utf-8')
//const loginpage = fs.readFileSync('login.html','utf-8')
//const profilepage = fs.readFileSync('profile.html','utf-8')
const cookieparser = require('cookie-parser')
const express = require('express')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const { chabi } = require('./authConfig')
const postlogin = require('./controllers/postlogin.js')
const postregister = require('./controllers/postregister.js')



const server = express(); 
server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())
server.set('view engine','ejs')

server.use('/courses',(req,res,next)=>{
    const token = req.cookies.jwttoken
    if (!token) {
        return res.redirect('/login')
    }

    try {
        jwt.verify(token,chabi)
        next()
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.redirect('/login')
        }
        next(error)
    }
})






// user exist karta hai ki nhi 
server.post('/login',postlogin)
server.post('/register',postregister)

server.get('/sendprofiledetails',(req,res)=>{
    let sendkarnewalaobject = {
        username : req.currentloggedinuser.name,
        useremail : req.currentloggedinuser.email
    }
let enrolled_courses = JSON.parse(orders).filter(ord=>ord.userid == req.currentloggedinuser.id)
sendkarnewalaobject.enrolledcourses = enrolled_courses
sendkarnewalaobject.enrolledcourses.forEach((courses)=>{
    let curcourse = JSON.parse(coursesdata).find(crs=>crs.courseid == courses.courseid)
    curcourse.coursedetails = curcourse
    console.log(curcourse)
});
res.send(sendkarnewalaobject)
})


server.get('/profile',(req,res)=>{
    let wopuraobj = jwt.verify(req.cookies.jwttoken,chabi)
    let user = JSON.parse(users).find(user=>user.email == wopuraobj.email)
    let currentuserkeorders = JSON.parse(orders).filter(ords=>ords.userid == user.id)
    console.log(currentuserkeorders)
    currentuserkeorders.forEach((order)=>{
        let currentcourse = JSON.parse(coursesdata).find(crs=>crs.courseid == order.courseid)
        order.coursedetails = currentcourse
    })
    console.log(currentuserkeorders)
    
    res.render('profile.ejs', { user, currentuserkeorders })
})



server.get('/login',(req,res)=>{
    res.render('login.ejs')
})


server.get('/register',(req,res)=>{
    res.render('register.ejs')
})

server.get('/home',(req,res,next)=>{
    let currentloggedinuser = null
    const token = req.cookies.jwttoken

    if (token) {
        try {
            const decoded = jwt.verify(token,chabi)
            currentloggedinuser = JSON.parse(users).find(user=>user.email === decoded.email) || null
        } catch (error) {
            if (!(error instanceof jwt.JsonWebTokenError)) {
                return next(error)
            }
        }
    }

    res.render('Home.ejs',{
        isloggedin: currentloggedinuser !== null,
        username: currentloggedinuser ? currentloggedinuser.name : ''
    })
})

server.get('/courses',(req,res)=>{
    let coursearray = JSON.parse(coursesdata)
    let teamarray = JSON.parse(team)
    coursearray.forEach((course) => {
        let instructor = teamarray.find(member=>member.id == course.instructor)
        course.instructor = instructor
    });
res.render('courses.ejs',{coursearray:coursearray})
})

server.post('/createorder',(req,res)=>{
    //user
    let userid = 3
    let courseid = req.body.courseid

    res.send("user is enrolled in the course")
})


server.get('/getallcourses',(req,res)=>{
let coursearray = JSON.parse(coursesdata)
let teamarray = JSON.parse(team)
    coursearray.forEach((course) => {
        let instructor = teamarray.find(member=>member.id == course.instructor)
        course.instructor = instructor
    });
    
        res.send(JSON.stringify(coursearray))
})

// const server = http.createServer((req,res)=>{
//     console.log(req.url)
   
//     if(req.url =="/home"){
//     res.end(homepage)

//     }else if(req.url == '/courses'){
//         res.end(coursepage)
//     }else if(req.url == '/getallcourses'){

// let coursearray = JSON.parse(coursesdata)
// let teamarray = JSON.parse(team)
//     coursearray.forEach((course) => {
//         let instructor = teamarray.find(member=>member.id == course.instructor)
//         course.instructor = instructor
//     });
    
//         res.end(JSON.stringify(coursearray))
//     }
// })


server.listen(5000,()=>{
    console.log("mai sun rha hun .. ")
})