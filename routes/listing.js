const express=require("express");
const router = express.Router();

const wrapAsync=require("../utils/wrapAsync.js");
const Listing=require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const Review =require("../models/review.js")

const listingController =require("../controlllers/listing.js");
const multer = require('multer');
const {storage}= require("../cloudeConfig.js");
const upload= multer({ storage})

router.route("/")
.get(wrapAsync(listingController.index))
.post(isLoggedIn ,upload.single('listing[image]'), validateListing, wrapAsync(listingController.createListing));



//new route
router.get("/new",isLoggedIn,listingController.renderNewForm)

router.route("/:id")
.get( wrapAsync(listingController.showListing))
.put( isLoggedIn ,isOwner, upload.single('listing[image]'), validateListing, wrapAsync(listingController.updateListing))
.delete( isLoggedIn ,isOwner, wrapAsync(listingController.deleteListing));

//index route
// router.get("/",wrapAsync(listingController.index));



//show route
// router.get("/:id", wrapAsync(listingController.showListing));

//Create route
// router.post("/", isLoggedIn , validateListing, wrapAsync(listingController.createListing)); 

//Edit route
router.get("/:id/edit", isLoggedIn,isOwner, wrapAsync(listingController.editListing));

//Update Route
// router.put("/:id", isLoggedIn ,isOwner, validateListing, wrapAsync(listingController.updateListing));

// Delete Route
// router.delete("/:id", isLoggedIn ,isOwner, wrapAsync(listingController.deleteListing));

module.exports=router;