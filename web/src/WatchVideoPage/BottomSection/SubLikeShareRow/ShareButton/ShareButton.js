function ShareButton() {
  const pressed = () => {

    //no implementation
  }

  return(
    <div>
      <button id="ShareBtn"
        type="button" 
        class="btn btn-secondary rounded-pill" 
        data-toggle="button"
        aria-pressed="false"
        onClick={pressed}>
        <i className='bi bi-share-fill'> Share</i>
      </button>
    </div>
  );
}

export default ShareButton;
