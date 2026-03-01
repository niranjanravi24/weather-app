import express from 'express';
import axios from 'axios';

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine","ejs");

app.use(express.urlencoded({extended : true}))

app.use(express.static("public"));

app.get("/", (req,res)=>{
    res.render("index",{
        message:null,
        weather:null
    });
})

app.post("/weather", async (req,res) => {
    // console.log(req.body);
    // res.redirect('/');
    try {
        const cityName = req.body.city;
        const geoResponse = await axios.get(
            "https://geocoding-api.open-meteo.com/v1/search?name="+
            cityName+
            "&count=1"
        )
        // console.log(geoResponse.data);

        if(!geoResponse.data.results){
            res.render("index",{message : "City not found"});
            return;
        }

        const latitude = geoResponse.data.results[0].latitude;
        const longitude = geoResponse.data.results[0].longitude;
        const country = geoResponse.data.results[0].country;
        const name = geoResponse.data.results[0].name;

        const weatherResponse = await axios.get(
            "https://api.open-meteo.com/v1/forecast?latitude="+latitude+
            "&longitude="+longitude+
            "&current=temperature_2m,weather_code,precipitation"
        )

        // console.log(weatherResponse.data);

        const temperature = weatherResponse.data.current.temperature_2m;
        const precipitation = weatherResponse.data.current.precipitation;
        const weatherCode = weatherResponse.data.current.weather_code;

        res.render("index",{
            message: "Weather fetched successfully",
            weather : {
                city : cityName+", "+country,
                temp : temperature,
                code : weatherCode,
                precipi : precipitation
            }
        });

    } catch (error) {
        res.render("index",{message : "Something went wrong"});
    }
})
app.listen(port, ()=> {
    console.log(`Server running on ${port}`);
})