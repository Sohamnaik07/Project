if(process.env.NODE_ENV !="production"){
  require('dotenv').config();  
}



const express = require("express");
const app=express();
const mongoose=require("mongoose");
const Listing=require("./models/listing.js");
const path=require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync=require("./utils/wrapAsync.js");
const ExpressError=require("./utils/ExpressErr.js");
const {listingSchema, reviewSchema}=require("./schema.js");
const Review =require("./models/review.js")

const session= require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");

//Authotication Passport-local is used 
const passport= require("passport");
const LocalStrategy = require("passport-local");
const User= require("./models/user.js");

const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";
const dbUrl= process.env.ATLASDB_URL;


main()
 .then(()=>{
    console.log("connected to db");
 }).catch((err)=>{
    console.log(err); 
 })

async function main(){
    await mongoose.connect(dbUrl);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter: 20* 3600,
});

store.on("error",()=>{
    console.log("ERROR in mingo session store",err);
});

const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
};



app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




// app.get("/",(req,res)=>{
//     res.send("Hi i root");
// });

//Flash midlware
app.use((req,res,next)=>{
    res.locals.success= req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser = req.user;
    next();
})


//  const validateListing =(req,res,next)=>{
//      let {error}=listingSchema.validate(req.body);
  
//   if(error){
//     let errMsg=error.details.map((el)=>el.message).join(",")
//     throw new ExpressError(400,errMsg)
//   }else{
//     next(); 
//   }
    
//  }

//   const validateReview =(req,res,next)=>{
//      let {error}=reviewSchema.validate(req.body);
  
//   if(error){
//     let errMsg=error.details.map((el)=>el.message).join(",")
//     throw new ExpressError(400,errMsg)
//   }else{
//     next(); 
//   }
    
//  }

// //index route
// app.get("/listings",wrapAsync(async(req,res)=>{
//   const allListings= await Listing.find({});
//   res.render("listings/index.ejs",{allListings});
// }));

// //new route
// app.get("/listings/new",(req,res)=>{
//     res.render("listings/new.ejs");

// })

// //show route
// app.get("/listings/:id", wrapAsync(async (req,res)=>{
//     let {id}=req.params;
//     const listing = await Listing.findById(id).populate("reviews");
//     res.render("listings/show.ejs",{ listing });
// }));

// //Create route
// app.post("/listings",validateListing, wrapAsync( async (req,res,next)=>{
 
//          const newListing =  new Listing(req.body.listing);
//           await  newListing.save();
//           res.redirect("/listings");  
  

//    // let {title, description, image, price, country, location}=req.body;
//    })
// ); 

// //Edit route
// app.get("/listings/:id/edit", wrapAsync(async(req,res)=>{
//     let {id} = req.params;
//     const listing = await Listing.findById(id);
//     res.render("listings/edit.ejs",{listing});
// }));

// //Update Route
// app.put("/listings/:id", validateListing, wrapAsync(async (req, res) => {
   
//     let { id } = req.params;
//    await Listing.findByIdAndUpdate(id, { ...req.body.listing});
//    res.redirect(`/listings/${id}`);
// }));

// // Delete Route
// app.delete("/listings/:id",wrapAsync(async (req,res)=>{
//     let {id} = req.params;
//     let deletedListing = await Listing.findByIdAndDelete(id);
//     console.log(deletedListing);
//     res.redirect("/listings");

// }));



// app.get("/demouser", async (req,res)=>{
//     let fakeUser = new User({
//         email:"student2gmail.com",
//         username:"delta-student"
//     });

//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// })




app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/",userRouter);



// //Reviews 
// //post route
// app.post("/listings/:id/reviews", validateReview, wrapAsync (async(req,res)=>{
//     let listing = await Listing.findById(req.params.id);
//     let newReview = new Review(req.body.review);

//     listing.reviews.push(newReview);

//     await newReview.save();
//     await listing.save();

//     res.redirect(`/listings/${listing._id}`);

// }));

// ///Delete review route
// app.delete("/listings/:id/reviews/:reviewId", 
//   wrapAsync(async (req,res)=>{
//     let { id, reviewId}=req.params;

//     await Listing.findByIdAndUpdate(id,{$pull:{reviews: reviewId}});
//     await Review.findByIdAndDelete(reviewId);

//      res.redirect(`/listings/${id}`);
//   })
// );


// app.get("/testListing",(req,res)=>{
//    let sampleListing = new Listing ({
//         title:"My villa",
//         description: "By beach",
//         price:2000,
//         location:"Calanguate Goa",
//         country:"India",
//     });
    
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("successful testing");

// });
// app.all("*", (req,res,next)=>{
//     next(new ExpressError(404,"page not found"));
// });

app.use((err, req, res , next)=>{
    let {statusCode=500, message="somthing went wrong"} = err;
    res.status(statusCode).render("error.ejs" ,{message});
});



app.listen(8080,()=>{
    console.log("server is listing to port 8080");
});