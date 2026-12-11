import mongoose from 'mongoose';
const schema=new mongoose.Schema({contest:{type:mongoose.Schema.Types.ObjectId,ref:'Contest',required:true},question:{type:mongoose.Schema.Types.ObjectId,required:true},user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},language:{type:String,enum:['python','javascript','java','cpp'],required:true},code:{type:String,required:true,maxlength:20000},passed:{type:Number,default:0},total:{type:Number,default:0},score:{type:Number,default:0},status:{type:String,enum:['accepted','partial','wrong_answer','error'],required:true},details:{type:String,default:''}},{timestamps:true});
schema.index({contest:1,user:1,question:1,score:-1});
export default mongoose.model('ContestSubmission',schema);
