FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Habilia.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish Habilia.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 8080
# Plataformas de nuvem informam a porta pela variável PORT
CMD ASPNETCORE_URLS=http://+:${PORT:-8080} dotnet Habilia.dll
