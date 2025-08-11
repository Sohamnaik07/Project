const mongoose = require("mongoose");
const Schema = mongoose.Schema;

//Passport-local-mongoose used 
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
    email:{
        type: String,
        required: true
    }
});

userSchema.plugin(passportLocalMongoose);//automatic adds salt and hash function  and username also adds methods 

module.exports = mongoose.model('User', userSchema);