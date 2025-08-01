import express from 'express';
import vendorRoutes from './routes/vendorRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cors from 'cors';
import mongoose from 'mongoose';
import User from './models/user.js'
import jwt from 'jsonwebtoken'

const app = express();
const func = async()=>{ await mongoose.connect('').then(()=>{
  console.log('Connected to MongoDB');
}).catch((err)=>{
  console.log('Error connecting to MongoDB',err);
})
}

func()
app.use(cors({ origin: 'http://localhost:8081', credentials: true }));
app.use(express.json());



app.post('/api/register', async (req, res) => {
  try {
    console.log("from register api");
    const { username, email, password, role } = req.body;
    
    const isExists = await User.findOne({ email });
    if (isExists) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const newUser = await User.create({ username, email, password, role });
    const token = jwt.sign({ id: newUser._id }, 'Hello', { expiresIn: '1h' });

    res.status(201).json({ message: 'User registered successfully', token, role: newUser.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to register customer' });
  }
});


app.post('/api/login',async(req,res)=>{
  try{
    console.log("from login api")
    const {email,password}=req.body;
    const user = await User.findOne({email:email});
    if(!user){
      return res.status(400).json({error:'User not found'});
    }
    const role = user.role;
    const username = user.username;
    const token = jwt.sign({id:user._id},'Hello',{expiresIn:'1h'});
    res.status(200).json({message:'Login successful',token,role,username});
  }
  catch(err){
    res.status(500).json({error:'Failed to register customer'})
  }
})
//app.use('/api/customer', customerRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/auth', authRoutes);

export default app; 
