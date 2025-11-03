import express from "express";
import { getAuth, requireAuth } from "@clerk/express";
import Transaction from "../models/Transaction.js"; // asegúrate de que la ruta sea correcta

const router = express.Router();

// Middleware de autenticación: todas las rutas lo usan
router.use(requireAuth());

// GET /transactions
router.get("/transactions", async (req, res) => {
  const { userId } = getAuth(req);
  try {
    // obtiene userId desde Clerk
    

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: no userId found" });
    }

    // busca las transacciones del usuario
    const transactions = await Transaction.find({userId});

    res.status(200).json({ ok: true, transactions });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ ok: false, error: "Internal server error" });
  }
});

//POST /transactions
router.post("/transaction", async (req,res) => {
  const { amount, description } = req.body
  const {userId} = getAuth(req)
  if(!amount || ! description ){
    return res.status(422).send({error: "You must provide a description and amount"})
  }
  try {
    
    if(!userId){ return res.status(401).json({ error: "Unauthorized no userId found"})}

    const transaction = new Transaction({amount, description, userId:userId})
    await transaction.save()
    res.send(transaction)
    
  } catch (error) {
    res.status(422).send({error: error.message})
  }
})

// EDIT 

router.put('/transaction/:id', async (req,res)=>{
   const {id} = req.params
    const transactionData = req.body
  // const {userId} = getAuth(req)
  
  try {
    // if(!userId){ return res.status(401).json({ error: "Unauthorized no userId found"})}
    const updateTransaction = await Transaction.findByIdAndUpdate(id,transactionData,{new:true})
    if(!updateTransaction){return res.status(404).json({message:'transaction not found'})}
    res.send(updateTransaction)
    
  } catch (error) {
     res.status(500).send({error:error.message})
  }
})

// DELETE request

router.delete('/transaction/:id', async (req,res)=>{
  const {id} = req.params
  //const {userId} = getAuth(req)
  try {
    //if(!userId){ return res.status(401).json({ error: "Unauthorized no userId found"})}
    const deleteTransaction = await Transaction.findByIdAndDelete(id)
    if(!deleteTransaction){return res.status(404).json({message:'transaction not found'})}

    res.status(200).json({ message: 'User deleted successfully'});

  } catch (error) {
     res.status(500).send({error:error.message})
  }
})

export default router;

