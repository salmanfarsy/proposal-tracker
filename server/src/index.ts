import express, {Request, Response} from 'express';
import cors from 'cors';
import dotenv from 'dotenv';


dotenv.config()

const app = express();
const port = process.env.PORT;

app.use(cors());
app.use(express.json());

app.get('/', (req:Request, res: Response) =>{
    res.json("hello this is working");
})

app.listen(port, ()=>{
    console.log("this server is running ")
})