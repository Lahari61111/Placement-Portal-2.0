import mongoose from 'mongoose';
const questionSchema = new mongoose.Schema({title:{type:String,required:true,trim:true},statement:{type:String,required:true},difficulty:{type:String,enum:['Easy','Medium','Hard'],default:'Easy'},points:{type:Number,min:1,max:1000,default:100},sampleInput:{type:String,default:''},sampleOutput:{type:String,default:''},tests:[{input:{type:String,default:''},output:{type:String,required:true}}]}, {_id:true});
const schema = new mongoose.Schema({title:{type:String,required:true,trim:true},description:{type:String,default:''},startAt:{type:Date,required:true},endAt:{type:Date,required:true},published:{type:Boolean,default:false},questions:[questionSchema],createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}},{timestamps:true});
schema.index({startAt:1,endAt:1});
export default mongoose.model('Contest',schema);
