const mysql2=require("mysql2")
const express=require("express");
const app=express();
const port=3000;
const db=mysql2.createConnection({
    host:'127.0.0.1',
    port:3306,
    user:'root',
    password: '',
    database: 'market_db'
})
db.connect((error)=>{
    if(error){
        console.log("Fail to connect on DB 🤦‍♂️");
        
    }else{
        console.log("DB Connect success 😎");
        
    }
})
app.use(express.json());
app.post("/add-category" , (req , res)=>{
const query=`ALTER TABLE products
ADD Category VARCHAR(255)`;
db.execute(query, (err,result)=>{
    if(err){
        return res.status(500).json({message:"Server error" , err})
    }else{
        return res.status(200).json({message:"Category colum added" , result})
    }
})

});
app.delete("/products/:productID/Category", (req, res , next) => {
  const {productID} = req.params;

  const query = 'DELETE FROM products WHERE ProductID = ?';

  db.execute(query, [productID], (error,data, fields) => {
    if (error) {
      return res.status(500).json({ message: "Query error", error });
    }else{
        return data.affectedRows? res.status(200).json({ message: "Product deleted successfully" , data})
    :
    res.status(404).json({ message: "invaild account id" });
    }
    
  });
});

app.patch("/Suppliers/ContactNumber" , (req , res , next)=>{
    const query= `
ALTER TABLE Suppliers
MODIFY COLUMN ContactNumber VARCHAR(15)
`;
db.execute(query , (error , result , fields)=>{
    if(error){
        return res.status(500).json({message:"Qeery Error" , error})
    }else{
        return res.status(200).json({message:"Done" , result})
    }
})
    
})

app.patch("/products/ProductName/not-null" , (req,res,next)=>{
    const query=`ALTER TABLE products
MODIFY COLUMN ProductName VARCHAR(255) NOT NULL`;
db.execute(query , (error , result, fields)=>{
    if(error){
        return res.status(500).json({message:"Query Error" , error})
    }else{
        return res.status(200).json({message:"Done" , result})
    }
})
})

app.post("/Suppliers" , (req,res,next)=>{
    const query=`INSERT INTO Suppliers (SupplierName, ContactNumber)
VALUES ('FreshFoods', '01001234567')`;
db.execute(query , (error , result , fields)=>{
    if(error){
        return res.status(500).json({message:"Query Error" , error})
    }else{
        return res.status(200).json({message:"Done" , result})
    }
})
    
}) 
app.post("/products/freshfoods", (req, res) => {
    const query1 = `
INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
SELECT 'Milk', 15.00, 50, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods';
`;

const query2 = `
INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
SELECT 'Bread', 10.00, 30, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods';
`;

const query3 = `
INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
SELECT 'Eggs', 20.00, 40, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods';
`;
  db.query(query1, (error , result, fields) => {
    if (error) {
        return res.status(500).json({message:"Query Error" , error});
    }

    db.query(query2, (error , result, fields) => {
    if (error) {
        return res.status(500).json({message:"Query Error" , error});
    }
      db.query(query3, (error , result, fields) => {
    if (error) {
        return res.status(500).json({message:"Query Error" , error});
    }

        return res.status(201).json({message:"All 3 products added successfully ✅"});
      });
    });
  });
});
app.post("/sales/milk" , (req,res,next)=>{
    const query = `
    INSERT INTO Sales (ProductID, QuantitySold
, SaleDate)
    SELECT ProductID, 2, '2025-05-20'
    FROM Products
    WHERE ProductName = 'Milk'
    LIMIT 1;
  `;
  db.execute(query, (error , result , fields)=>{
    if(error){
        return res.status(500).json({message:"Query Error", error})
    }else{
        return res.status(200).json({message:"Done" , result})
    }
  })
    
})
app.patch("/Products/id/:id/Price/:newPrice" , (req,res,next)=>{
    const ProductId=req.params.id;
    const newPrice=req.params.newPrice;
    const query=`UPDATE Products SET Price =? WHERE ProductID=?`;
db.execute(query, [ProductId, newPrice], (error, result, fields)=>{
    if(error){
        return res.status(500).json({message:"Query Error" , error})
    }else{
        return res.status(200).json({message:"Done" , result})
    }
})
    
})
app.delete("/Products/:ProductID/Eggs" , (req,res,next)=>{
    const {ProductID}=req.params;
    const query=`DELETE FROM Products where ProductID=? `
    db.execute(query, [ProductID] , (error , result , fields)=>{
        if(error){
            return res.status(500).json({message:"Query Error" , error})
        }else{
            return res.status(201).json({message:"Done" , result})
        }
    })
    
})
app.get("/products/total-sold", (req, res) => {
  const query = `
    SELECT p.ProductName, SUM(s.QuantitySold) AS TotalSold
    FROM Products p
    JOIN Sales s ON p.productID = s.productID
    GROUP BY p.ProductName
  `;

  db.execute(query, (error, results) => {
    if (error) return res.status(500).json({ message: "Query Error", error });

    res.status(200).json({ message: "Total quantity sold for each product", data: results });
  });
});
app.get("/products/highest-stock", (req, res) => {
  const query = `
    SELECT * 
    FROM Products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `;

  db.execute(query, (error, results) => {
    if (error) return res.status(500).json({ message: "Query Error", error });

    res.status(200).json({ message: "Product with highest stock", product: results[0] });
  });
});
app.get("/suppliers/start-with-f", (req, res) => {
  const query = `
    SELECT *
    FROM Suppliers
    WHERE SupplierName LIKE 'F%'
  `;

  db.execute(query, (error, results) => {
    if (error) return res.status(500).json({ message: "Query Error", error });

    res.status(200).json({ message: "Suppliers with names starting with 'F'", data: results });
  });
});
app.get('/unsold-products', (req, res) => {
  const query = `
    SELECT p.*
    FROM Products p
    LEFT JOIN Sales s ON p.ProductID = s.ProductID
    WHERE s.ProductID IS NULL
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database query error' });
    }
    res.json(results);
  });
});
app.get('/sales', (req, res) => {
  const query = `
    SELECT s.SaleID, p.ProductName, s.SaleDate, s.QuantitySold
    FROM Sales s
    JOIN Products p ON s.ProductID = p.ProductID
    ORDER BY s.SaleDate DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database query error' });
    }
    res.json(results);
  });
});
app.get('/products', (req, res) => {
    const query=`SELECT * FROM Products`;
  db.execute(query, (error, result) => {
    if (error){
        return res.status(500).json({ message:"Query Error" , error });
    } else{
        return res.status(201).json({message:"Done" , result})
    }
  });
});
app.post('/products', (req, res) => {
  const { ProductName, Price, SupplierID } = req.body;
  const query=`INSERT INTO Products (ProductName, Price,SupplierID ) VALUES (?, ?, ?)`;
  db.execute(query,[ProductName, Price , SupplierID],(error, result) => {
      if (error){
        return res.status(500).json({ message:"Query Error"  , error});
      }
      return res.status(201).json({ message: 'Product added', result });
    }
  );
});
app.patch('/products/:id', (req, res) => {
  const { id } = req.params;
  const { ProductName, Price } = req.body;
  const query=`UPDATE Products SET ProductName = ?, Price = ? WHERE ProductID = ?`;
  db.execute(query,[ProductName, Price, id],(error , result) => {
      if (error){
        return res.status(500).json({ message:"Query Error" , error});
      } else{
         return res.status(201).json({ message: 'Product updated', result });
      }
     
    }
  );
});
app.delete('/sales/:id', (req, res) => {
  const { id } = req.params;
  const query=`DELETE FROM Sales WHERE SaleID = ?`;
  db.execute(query,[id],(error , result) => {
      if (error){
        return res.status(500).json({ message:"Query Error" , error });
      }else{
        res.status(201).json({ message: 'Sale deleted' , result});
      }
      
    }
  );
});
app.listen(port, ()=> console.log(`Example app listening on port ${port}!`)
);